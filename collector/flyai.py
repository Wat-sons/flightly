from __future__ import annotations

import json
import os
import subprocess
from dataclasses import dataclass
from typing import Any, Callable

from .config import Route


SOURCE = "fliggy_flyai"
CABIN_BY_ROUTE = {
    "ECONOMY": "economy",
    "BUSINESS": "business",
    "FIRST": "first",
}


class FlyAIError(RuntimeError):
    """A recoverable or terminal problem while querying the FlyAI CLI."""


@dataclass(frozen=True)
class CliResult:
    returncode: int
    stdout: str
    stderr: str


CliRunner = Callable[[list[str], dict[str, str], float], CliResult]


def _snippet(text: str, limit: int = 300) -> str:
    compact = " ".join(text.split())
    if len(compact) <= limit:
        return compact
    return compact[:limit] + "…"


def _run_cli(
    args: list[str], env: dict[str, str], timeout: float
) -> CliResult:
    try:
        completed = subprocess.run(
            args,
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
            check=False,
        )
    except FileNotFoundError as exc:
        raise FlyAIError(
            f"FlyAI CLI not found: {args[0]}. Install @fly-ai/flyai-cli."
        ) from exc
    except subprocess.TimeoutExpired as exc:
        raise FlyAIError(f"FlyAI CLI timed out after {timeout:g}s") from exc
    except OSError as exc:
        raise FlyAIError(f"Could not start FlyAI CLI: {exc}") from exc
    return CliResult(
        completed.returncode,
        completed.stdout or "",
        completed.stderr or "",
    )


def _parse_payload(raw: str) -> dict[str, Any]:
    text = raw.lstrip("\ufeff").strip()
    if not text:
        raise FlyAIError("FlyAI CLI returned an empty response")
    try:
        payload = json.loads(text)
    except json.JSONDecodeError as exc:
        raise FlyAIError("FlyAI CLI returned invalid JSON") from exc
    if not isinstance(payload, dict):
        raise FlyAIError("FlyAI CLI returned an invalid response")
    status = payload.get("status")
    if status not in (None, 0, "0"):
        message = str(
            payload.get("message")
            or payload.get("systemMessage")
            or "unknown error"
        )
        raise FlyAIError(f"FlyAI API error (status {status}): {message}")
    return payload


def _normalise_item(item: Any, currency: str) -> dict[str, Any] | None:
    if not isinstance(item, dict):
        return None
    raw_price = item.get("ticketPrice")
    if isinstance(raw_price, bool):
        return None
    try:
        price = round(float(raw_price), 2)
    except (TypeError, ValueError):
        return None
    if price <= 0:
        return None

    journeys = item.get("journeys")
    if not isinstance(journeys, list) or not journeys:
        return None

    flight_parts: list[str] = []
    for journey in journeys:
        if not isinstance(journey, dict):
            return None
        segments = journey.get("segments")
        if not isinstance(segments, list) or not segments:
            return None
        for segment in segments:
            if not isinstance(segment, dict):
                return None
            flight_no = segment.get("marketingTransportNo")
            dep_code = segment.get("depStationCode") or segment.get("depCityCode")
            arr_code = segment.get("arrStationCode") or segment.get("arrCityCode")
            dep_at = segment.get("depDateTime")
            if not all(
                isinstance(value, str) and value.strip()
                for value in (flight_no, dep_code, arr_code, dep_at)
            ):
                return None
            flight_parts.append(f"{flight_no}:{dep_code}-{arr_code}:{dep_at}")

    if not flight_parts:
        return None
    return {
        "flightId": "|".join(flight_parts),
        "price": price,
        "currency": currency,
    }


class FlyAIClient:
    """Search Fliggy fares through the official FlyAI MCP CLI.

    The API key is only passed to the CLI through the environment. Sources are
    labelled ``fliggy_flyai`` so FlyAI observations never claim to come from
    Amadeus.
    """

    def __init__(
        self,
        api_key: str,
        *,
        cli_path: str = "flyai",
        runner: CliRunner | None = None,
        timeout: float = 90.0,
        journey_type: str | None = "1",
    ) -> None:
        key = (api_key or "").strip()
        if not key:
            raise FlyAIError(
                "FLYAI_API_KEY is missing; create a key at "
                "https://flyai.open.fliggy.com/"
            )
        self._api_key = key
        self.source = SOURCE
        self._cli_path = cli_path
        self._runner = runner or _run_cli
        self._timeout = float(timeout)

        mode = (journey_type or "").strip().lower()
        if mode in {"", "all", "any", "0"}:
            self._journey_type: str | None = None
        elif mode in {"1", "direct"}:
            self._journey_type = "1"
        elif mode in {"2", "transit"}:
            self._journey_type = "2"
        else:
            raise FlyAIError(
                f"Unsupported FLIGHTLY_FLYAI_JOURNEY_TYPE: {journey_type!r}"
            )

    def _build_args(self, route: Route, cabin: str) -> list[str]:
        args = [
            self._cli_path,
            "search-flight",
            "--origin",
            route.origin,
            "--destination",
            route.destination,
            "--dep-date",
            route.departure_date.isoformat(),
            "--sort-type",
            "3",
        ]
        if route.return_date is not None:
            args.extend(["--back-date", route.return_date.isoformat()])
        if self._journey_type is not None:
            args.extend(["--journey-type", self._journey_type])
        args.extend(["--seat-class-name", cabin])
        return args

    def search(self, route: Route) -> list[dict[str, Any]]:
        cabin = CABIN_BY_ROUTE.get(route.cabin)
        if cabin is None:
            raise FlyAIError(
                f"FlyAI provider does not support the {route.cabin} cabin"
            )
        if route.passengers != 1:
            raise FlyAIError("FlyAI provider only supports one passenger")
        if route.currency != "CNY":
            raise FlyAIError("FlyAI provider only supports CNY routes")

        env = os.environ.copy()
        env["FLYAI_API_KEY"] = self._api_key
        result = self._runner(self._build_args(route, cabin), env, self._timeout)
        if result.returncode != 0:
            detail = _snippet(result.stderr or result.stdout)
            message = f"FlyAI CLI failed (exit {result.returncode})"
            if detail:
                message = f"{message}: {detail}"
            raise FlyAIError(message)

        payload = _parse_payload(result.stdout)
        data = payload.get("data")
        if not isinstance(data, dict):
            raise FlyAIError("FlyAI response is missing data")
        items = data.get("itemList")
        if items is None:
            return []
        if not isinstance(items, list):
            raise FlyAIError("FlyAI response itemList is invalid")

        offers: dict[str, dict[str, Any]] = {}
        for item in items:
            offer = _normalise_item(item, route.currency)
            if offer is None:
                continue
            existing = offers.get(offer["flightId"])
            if existing is None or offer["price"] < existing["price"]:
                offers[offer["flightId"]] = offer
        return sorted(
            offers.values(),
            key=lambda offer: (offer["price"], offer["flightId"]),
        )
