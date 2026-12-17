from __future__ import annotations

import json
import os
import subprocess
import time
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any, Callable, Mapping

from .config import Route


SOURCE = "fliggy_flyai"
DEFAULT_AIRPORTS_PATH = (
    Path(__file__).resolve().parent.parent / "src" / "data" / "airports.json"
)
CABIN_BY_ROUTE = {
    "ECONOMY": "economy",
    "BUSINESS": "business",
    "FIRST": "first",
}


class FlyAIError(RuntimeError):
    """A recoverable or terminal problem while querying the FlyAI CLI."""


class FlyAITransientError(FlyAIError):
    """A temporary upstream problem that is safe to retry."""


TRANSIENT_MARKERS = (
    "暂无票源",
    "rate limit",
    "too many requests",
    "请稍后",
    "try again",
)


@lru_cache(maxsize=1)
def _default_airport_names() -> dict[str, str]:
    try:
        raw = json.loads(DEFAULT_AIRPORTS_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    return {
        item["iata"]: item["name"]
        for item in raw
        if isinstance(item, dict)
        and isinstance(item.get("iata"), str)
        and isinstance(item.get("name"), str)
    }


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
        error = (
            FlyAITransientError
            if any(marker in message.lower() for marker in TRANSIENT_MARKERS)
            else FlyAIError
        )
        raise error(f"FlyAI API error (status {status}): {message}")
    return payload


def _normalise_item(item: Any, route: Route) -> dict[str, Any] | None:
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
    journey_endpoints: list[tuple[set[str], set[str]]] = []
    for journey in journeys:
        if not isinstance(journey, dict):
            return None
        segments = journey.get("segments")
        if not isinstance(segments, list) or not segments:
            return None
        departure_codes: set[str] = set()
        arrival_codes: set[str] = set()
        for segment in segments:
            if not isinstance(segment, dict):
                return None
            flight_no = segment.get("marketingTransportNo")
            dep_codes = {
                code
                for code in (
                    segment.get("depStationCode"),
                    segment.get("depCityCode"),
                )
                if isinstance(code, str) and code.strip()
            }
            arr_codes = {
                code
                for code in (
                    segment.get("arrStationCode"),
                    segment.get("arrCityCode"),
                )
                if isinstance(code, str) and code.strip()
            }
            dep_at = segment.get("depDateTime")
            if not all(
                isinstance(value, str) and value.strip()
                for value in (flight_no, dep_at)
            ):
                return None
            if not dep_codes or not arr_codes:
                return None
            dep_code = segment.get("depStationCode") or segment.get("depCityCode")
            arr_code = segment.get("arrStationCode") or segment.get("arrCityCode")
            flight_parts.append(f"{flight_no}:{dep_code}-{arr_code}:{dep_at}")
            if not departure_codes:
                departure_codes = dep_codes
            arrival_codes = arr_codes
        journey_endpoints.append((departure_codes, arrival_codes))

    if not flight_parts or not journey_endpoints:
        return None

    origin = route.origin
    destination = route.destination
    if route.trip_type == "round_trip":
        if len(journey_endpoints) < 2:
            return None
        outbound_departure, outbound_arrival = journey_endpoints[0]
        return_departure, return_arrival = journey_endpoints[-1]
        if origin not in outbound_departure or destination not in outbound_arrival:
            return None
        if destination not in return_departure or origin not in return_arrival:
            return None
    else:
        first_departure = journey_endpoints[0][0]
        final_arrival = journey_endpoints[-1][1]
        if origin not in first_departure or destination not in final_arrival:
            return None

    if not flight_parts:
        return None
    return {
        "flightId": "|".join(flight_parts),
        "price": price,
        "currency": route.currency,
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
        retry_attempts: int = 3,
        retry_delay: float = 5.0,
        sleep: Callable[[float], None] | None = None,
        airport_names: Mapping[str, str] | None = None,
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
        self._retry_attempts = max(1, int(retry_attempts))
        self._retry_delay = max(0.0, float(retry_delay))
        self._sleep = sleep or time.sleep
        self._airport_names = (
            dict(airport_names)
            if airport_names is not None
            else _default_airport_names()
        )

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
        origin = self._airport_names.get(route.origin, route.origin)
        destination = self._airport_names.get(route.destination, route.destination)
        args = [
            self._cli_path,
            "search-flight",
            "--origin",
            origin,
            "--destination",
            destination,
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

    def _search_once(self, route: Route, cabin: str) -> list[dict[str, Any]]:
        env = os.environ.copy()
        env["FLYAI_API_KEY"] = self._api_key
        result = self._runner(self._build_args(route, cabin), env, self._timeout)
        if result.returncode != 0:
            detail = _snippet(result.stderr or result.stdout)
            message = f"FlyAI CLI failed (exit {result.returncode})"
            if detail:
                message = f"{message}: {detail}"
            error = (
                FlyAITransientError
                if any(marker in message.lower() for marker in TRANSIENT_MARKERS)
                else FlyAIError
            )
            raise error(message)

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
            offer = _normalise_item(item, route)
            if offer is None:
                continue
            existing = offers.get(offer["flightId"])
            if existing is None or offer["price"] < existing["price"]:
                offers[offer["flightId"]] = offer
        return sorted(
            offers.values(),
            key=lambda offer: (offer["price"], offer["flightId"]),
        )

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

        last_error: FlyAIError | None = None
        for attempt in range(self._retry_attempts):
            try:
                return self._search_once(route, cabin)
            except FlyAITransientError as exc:
                last_error = exc
                if attempt + 1 < self._retry_attempts:
                    delay = self._retry_delay * (2**attempt)
                    if delay > 0:
                        self._sleep(delay)
        assert last_error is not None
        raise last_error
