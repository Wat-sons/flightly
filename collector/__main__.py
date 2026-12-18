from __future__ import annotations

import argparse
import hashlib
import logging
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .alerts import update_alerts
from .amadeus import AmadeusClient, AmadeusError
from .analytics import (
    build_stats,
    select_history_for_current_sources,
)
from .config import ConfigError, Route, load_routes
from .flyai import FlyAIClient, FlyAIError
from .store import (
    append_history,
    load_json,
    load_jsonl,
    write_json_if_changed,
)


ROOT = Path(__file__).resolve().parent.parent
LOGGER = logging.getLogger("flightly")
OBSERVATION_LIMIT = 5

SOURCE_EMPTY_MARKERS = (
    "暂无票源",
    "no bookable offers",
    "no ticket",
    "no tickets",
)


def _is_source_empty_failure(message: str) -> bool:
    """An expected no-inventory result should not fail the Actions workflow.

    It is still recorded as a failed observation run so the page can keep its
    "latest scan failed" state. Only hard errors (auth, missing CLI, quota,
    network) should produce a red workflow run and a GitHub failure email.
    """
    normalized = message.casefold()
    return any(marker in normalized for marker in SOURCE_EMPTY_MARKERS)


def _build_provider(environment: dict[str, str]) -> AmadeusClient | FlyAIClient:
    provider = (
        environment.get("FLIGHTLY_PROVIDER", "flyai").strip().lower()
        or "flyai"
    )
    if provider == "amadeus":
        client_id = environment.get("AMADEUS_CLIENT_ID", "").strip()
        client_secret = environment.get("AMADEUS_CLIENT_SECRET", "").strip()
        amadeus_env = environment.get("AMADEUS_ENV", "test").strip().lower()
        if not client_id or not client_secret:
            raise ValueError(
                "Missing Amadeus API credentials "
                "(AMADEUS_CLIENT_ID / AMADEUS_CLIENT_SECRET)"
            )
        return AmadeusClient(
            client_id,
            client_secret,
            environment=amadeus_env,
            timeout=float(environment.get("FLIGHTLY_HTTP_TIMEOUT", "20")),
        )
    if provider in {"flyai", "fliggy", "fliggy_flyai"}:
        api_key = environment.get("FLYAI_API_KEY", "").strip()
        if not api_key:
            raise ValueError(
                "FLYAI_API_KEY is missing; add it to GitHub Secrets or your "
                "local environment"
            )
        return FlyAIClient(
            api_key,
            cli_path=environment.get("FLYAI_CLI", "flyai"),
            timeout=float(environment.get("FLIGHTLY_FLYAI_TIMEOUT", "90")),
            journey_type=environment.get("FLIGHTLY_FLYAI_JOURNEY_TYPE", "1"),
            retry_attempts=int(environment.get("FLIGHTLY_FLYAI_ATTEMPTS", "3")),
            retry_delay=float(environment.get("FLIGHTLY_FLYAI_RETRY_DELAY", "5")),
        )
    raise ValueError(f"Unknown FLIGHTLY_PROVIDER: {provider}")


def utc_now() -> str:
    return (
        datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z")
    )


def _observation_id(route_id: str, captured_at: str, offers: list[dict[str, Any]]) -> str:
    signature = "|".join(
        f"{offer['flightId']}:{offer['price']:.2f}" for offer in offers
    )
    digest = hashlib.sha1(
        f"{route_id}|{captured_at}|{signature}".encode("utf-8")
    ).hexdigest()[:20]
    return f"obs-{digest}"


def _empty_latest_route(route: Route) -> dict[str, Any]:
    return {
        "routeId": route.id,
        "status": "pending",
        "source": None,
        "currency": route.currency,
        "observedAt": None,
        "currentPrice": None,
        "flightId": None,
        "offers": [],
    }


def _successful_latest_route(
    route: Route, snapshot: dict[str, Any], offers: list[dict[str, Any]]
) -> dict[str, Any]:
    return {
        "routeId": route.id,
        "status": "observed",
        "source": snapshot["source"],
        "currency": route.currency,
        "observedAt": snapshot["capturedAt"],
        "currentPrice": snapshot["price"],
        "flightId": snapshot["flightId"],
        "offers": offers,
    }


def _replace_offer_source(offers: list[dict[str, Any]], source: str) -> list[dict[str, Any]]:
    for offer in offers:
        offer["source"] = source
    return offers


def _step_summary(
    routes: list[Route],
    latest_routes: list[dict[str, Any]],
    failures: list[tuple[Route, str]],
    captured_at: str,
    new_observations: int,
    new_alerts: int,
) -> None:
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if not summary_path:
        return
    lines = [
        f"## FLIGHTLY collection · {captured_at}",
        "",
        f"- Observed routes: {sum(1 for route in latest_routes if route['status'] == 'observed')}",
        f"- Failed routes: {len(failures)}",
        f"- New observations: {new_observations}",
        f"- New alerts: {new_alerts}",
        "",
        "| Route | Status | Current observed price |",
        "| --- | --- | --- |",
    ]
    routes_by_id = {route.id: route for route in routes}
    for route in latest_routes:
        config = routes_by_id.get(route["routeId"])
        codes = f"{config.origin} → {config.destination}" if config else route["routeId"]
        price = (
            f"{route['currentPrice']:.2f} {route['currency']}"
            if route.get("currentPrice") is not None
            else "—"
        )
        lines.append(f"| {codes} | {route['status']} | {price} |")
    if failures:
        lines.extend(["", "### Failures", ""])
        for route, message in failures:
            lines.append(f"- `{route.id}`: {message}")
    try:
        with open(summary_path, "a", encoding="utf-8") as handle:
            handle.write("\n".join(lines) + "\n")
    except OSError:
        pass


def collect(env: dict[str, str] | None = None, now: str | None = None) -> int:
    environment = os.environ if env is None else env
    config_path = ROOT / "config" / "routes.json"
    data_dir = ROOT / "data"

    try:
        routes = load_routes(config_path)
    except ConfigError as exc:
        LOGGER.error("Configuration error: %s", exc)
        print(f"::error title=FLIGHTLY configuration::{exc}")
        return 2

    requested_ids = [
        part.strip()
        for part in environment.get("FLIGHTLY_ROUTE_IDS", "").split(",")
        if part.strip()
    ]
    if requested_ids:
        known_ids = {route.id for route in routes}
        unknown_ids = [route_id for route_id in requested_ids if route_id not in known_ids]
        if unknown_ids:
            message = f"unknown FLIGHTLY_ROUTE_IDS: {', '.join(unknown_ids)}"
            LOGGER.error(message)
            print(f"::error title=FLIGHTLY configuration::{message}")
            return 2
        requested_set = set(requested_ids)
        enabled_routes = [
            route
            for route in routes
            if route.enabled and route.id in requested_set
        ]
    else:
        enabled_routes = [route for route in routes if route.enabled]
    captured_at = now or utc_now()
    previous_latest = load_json(
        data_dir / "latest.json",
        {"schemaVersion": 2, "lastSuccessfulAt": None, "routes": []},
    )
    previous_by_id = {
        route.get("routeId"): route
        for route in previous_latest.get("routes", [])
        if isinstance(route, dict) and isinstance(route.get("routeId"), str)
    }
    previous_analytics = load_json(
        data_dir / "analytics.json",
        {
            "schemaVersion": 2,
            "lastSuccessfulAt": None,
            "routes": [],
            "alerts": {
                "schemaVersion": 1,
                "updatedAt": None,
                "states": {},
                "events": [],
            },
        },
    )
    previous_alerts = previous_analytics.get(
        "alerts",
        {"schemaVersion": 1, "updatedAt": None, "states": {}, "events": []},
    )
    previous_runs = previous_analytics.get("runs")
    if not isinstance(previous_runs, list):
        previous_runs = []
    history_dir = data_dir / "history"

    failures: list[tuple[Route, str]] = []
    snapshots: list[dict[str, Any]] = []
    history_records_by_route: dict[str, list[dict[str, Any]]] = {}
    latest_by_id: dict[str, dict[str, Any]] = {}

    client: AmadeusClient | FlyAIClient | None = None
    if enabled_routes:
        try:
            client = _build_provider(environment)
        except (AmadeusError, FlyAIError, ValueError) as exc:
            LOGGER.error("Could not initialise collector: %s", exc)
            print(f"::error title=FLIGHTLY provider::{exc}")
            return 2

    for route in enabled_routes:
        assert client is not None
        try:
            offers = client.search(route)
            if not offers:
                raise ValueError("the API returned no bookable offers")
            offers = _replace_offer_source(offers, client.source)
            lowest = offers[0]
            snapshot = {
                "capturedAt": captured_at,
                "routeId": route.id,
                "source": client.source,
                "currency": route.currency,
                "price": lowest["price"],
                "flightId": lowest["flightId"],
            }
            snapshots.append(snapshot)
            latest_by_id[route.id] = _successful_latest_route(
                route, snapshot, offers
            )
            history_records_by_route.setdefault(route.id, []).append(
                {
                    "observationId": _observation_id(route.id, captured_at, offers),
                    "capturedAt": captured_at,
                    "routeId": route.id,
                    "source": client.source,
                    "currency": route.currency,
                    "price": lowest["price"],
                    "flightId": lowest["flightId"],
                    "offers": [
                        {"flightId": offer["flightId"], "price": offer["price"]}
                        for offer in offers[:OBSERVATION_LIMIT]
                    ],
                }
            )
            LOGGER.info(
                "%s → %s: %s %.2f (%s)",
                route.origin,
                route.destination,
                route.currency,
                lowest["price"],
                client.source,
            )
        except (AmadeusError, FlyAIError, ValueError) as exc:
            failures.append((route, str(exc)))
            LOGGER.warning("%s: collection failed: %s", route.id, exc)
            print(
                f"::warning title=FLIGHTLY collection::{route.id}: {exc}"
            )

    run = None
    if enabled_routes:
        success_ids = [route.id for route in enabled_routes if route.id in latest_by_id]
        failed_ids = [route.id for route, _ in failures]
        run_digest = hashlib.sha1(
            f"{captured_at}|{','.join(success_ids)}|{','.join(failed_ids)}".encode(
                "utf-8"
            )
        ).hexdigest()[:12]
        run = {
            "id": f"run-{run_digest}",
            "at": captured_at,
            "source": client.source if client is not None else None,
            "activeRouteCount": len(enabled_routes),
            "successCount": len(success_ids),
            "failureCount": len(failed_ids),
            "successRouteIds": success_ids,
            "failedRouteIds": failed_ids,
            "complete": len(failed_ids) == 0,
        }
    runs = [*previous_runs]
    if run is not None:
        runs.append(run)
        runs = runs[-200:]

    # latest.json covers every configured route. A paused or failed route keeps
    # its last observed quote; a route without a quote is explicitly "pending".
    latest_routes: list[dict[str, Any]] = []
    for route in routes:
        if route.id in latest_by_id:
            latest_routes.append(latest_by_id[route.id])
        elif route.id in previous_by_id:
            latest_routes.append(previous_by_id[route.id])
        else:
            latest_routes.append(_empty_latest_route(route))

    last_successful_at = max(
        (
            route.get("observedAt")
            for route in latest_routes
            if isinstance(route.get("observedAt"), str)
        ),
        default=None,
    )
    latest = {
        "schemaVersion": 2,
        "lastSuccessfulAt": last_successful_at,
        "routes": latest_routes,
    }

    new_observations = 0
    for route_id, records in history_records_by_route.items():
        new_observations += append_history(
            history_dir / f"{route_id}.jsonl", records
        )

    # Re-read the per-route JSONL files so analytics.json describes the same
    # complete data set, including observations appended just now.
    histories = {
        route.id: load_jsonl(history_dir / f"{route.id}.jsonl") for route in routes
    }
    history = [record for records in histories.values() for record in records]
    current_sources = {
        route.get("routeId"): route.get("source")
        for route in latest_routes
        if isinstance(route.get("routeId"), str) and isinstance(route.get("source"), str)
    }
    scoped_history = select_history_for_current_sources(history, current_sources)
    stats = build_stats(scoped_history, routes)
    alerts, new_alerts = update_alerts(previous_alerts, snapshots, routes)
    analytics = {
        "schemaVersion": 2,
        "lastSuccessfulAt": last_successful_at,
        "routes": stats["routes"],
        "alerts": alerts,
        "runs": runs,
    }

    changed_files: list[str] = []
    if write_json_if_changed(
        data_dir / "routes.json", [route.public_fields() for route in routes]
    ):
        changed_files.append("routes.json")
    if write_json_if_changed(data_dir / "latest.json", latest):
        changed_files.append("latest.json")
    if write_json_if_changed(data_dir / "analytics.json", analytics):
        changed_files.append("analytics.json")
    if new_observations:
        changed_files.append("history/*.jsonl")

    LOGGER.info(
        "Appended %s observation(s); %s new alert(s); changed: %s",
        new_observations,
        new_alerts,
        ", ".join(changed_files) or "none",
    )
    _step_summary(
        routes, latest_routes, failures, captured_at, new_observations, new_alerts
    )

    if enabled_routes and len(failures) == len(enabled_routes):
        if all(_is_source_empty_failure(message) for _, message in failures):
            print(
                "::warning title=FLIGHTLY collection::"
                "No bookable fares for the selected route; "
                "failure recorded, workflow complete"
            )
            return 0
        print("::error title=FLIGHTLY collection::Every enabled route failed")
        return 1
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Collect one round of FLIGHTLY fares into JSON/JSONL files."
    )
    parser.add_argument(
        "--log-level",
        default="INFO",
        choices=("DEBUG", "INFO", "WARNING", "ERROR"),
    )
    args = parser.parse_args(argv)
    logging.basicConfig(
        level=getattr(logging, args.log_level),
        format="%(asctime)s %(levelname)s %(message)s",
    )
    try:
        return collect()
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
