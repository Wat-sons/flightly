from __future__ import annotations

import json
import re
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Any


CABINS = ("ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", "FIRST")
TRIP_TYPES = ("one_way", "round_trip")
IATA_RE = re.compile(r"^[A-Z]{3}$")
ROUTE_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$")
CURRENCY_RE = re.compile(r"^[A-Z]{3}$")
ALLOWED_KEYS = {
    "id",
    "label",
    "origin",
    "destination",
    "departureDate",
    "returnDate",
    "tripType",
    "passengers",
    "cabin",
    "targetPrice",
    "currency",
    "enabled",
}


class ConfigError(ValueError):
    """Raised when routes.json cannot be used safely."""


@dataclass(frozen=True)
class Route:
    id: str
    label: str
    origin: str
    destination: str
    departure_date: date
    return_date: date | None
    trip_type: str
    passengers: int
    cabin: str
    target_price: float | None
    currency: str
    enabled: bool

    def public_fields(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "label": self.label,
            "origin": self.origin,
            "destination": self.destination,
            "departureDate": self.departure_date.isoformat(),
            "returnDate": self.return_date.isoformat() if self.return_date else None,
            "tripType": self.trip_type,
            "passengers": self.passengers,
            "cabin": self.cabin,
            "targetPrice": self.target_price,
            "currency": self.currency,
            "enabled": self.enabled,
        }


def _parse_date(value: Any, where: str) -> date:
    if not isinstance(value, str):
        raise ConfigError(f"{where}: expected an ISO date such as 2027-04-03")
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise ConfigError(
            f"{where}: expected an ISO date such as 2027-04-03, got {value!r}"
        ) from exc


def _number(value: Any, where: str, *, minimum: float | None = None) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ConfigError(f"{where}: expected a number")
    number = float(value)
    if minimum is not None and number < minimum:
        raise ConfigError(f"{where}: expected a number >= {minimum}")
    return number


def _parse_route(item: Any, index: int) -> Route:
    where = f"routes[{index}]"
    if not isinstance(item, dict):
        raise ConfigError(f"{where}: expected an object")

    unknown = sorted(set(item) - ALLOWED_KEYS)
    if unknown:
        raise ConfigError(f"{where}: unknown field(s): {', '.join(unknown)}")

    route_id = item.get("id")
    if not isinstance(route_id, str) or not ROUTE_ID_RE.fullmatch(route_id):
        raise ConfigError(f"{where}.id: use 1–64 letters, digits, '_' or '-'")
    where = f"route '{route_id}'"

    label = item.get("label", "")
    if not isinstance(label, str) or len(label) > 80:
        raise ConfigError(f"{where}.label: expected text of at most 80 characters")

    origin = item.get("origin")
    destination = item.get("destination")
    if not isinstance(origin, str) or not IATA_RE.fullmatch(origin):
        raise ConfigError(f"{where}.origin: expected a three-letter IATA code")
    if not isinstance(destination, str) or not IATA_RE.fullmatch(destination):
        raise ConfigError(f"{where}.destination: expected a three-letter IATA code")
    if origin == destination:
        raise ConfigError(f"{where}: origin and destination must differ")

    departure_date = _parse_date(item.get("departureDate"), f"{where}.departureDate")
    trip_type = item.get("tripType")
    if trip_type not in TRIP_TYPES:
        raise ConfigError(
            f"{where}.tripType: expected one of {', '.join(TRIP_TYPES)}"
        )

    raw_return = item.get("returnDate")
    return_date: date | None = None
    if trip_type == "round_trip":
        if raw_return is None:
            raise ConfigError(f"{where}.returnDate: required for a round trip")
        return_date = _parse_date(raw_return, f"{where}.returnDate")
        if return_date <= departure_date:
            raise ConfigError(
                f"{where}.returnDate: must be after departureDate"
            )
    elif raw_return is not None:
        raise ConfigError(
            f"{where}.returnDate: must be omitted for a one-way route"
        )

    passengers = item.get("passengers")
    if (
        isinstance(passengers, bool)
        or not isinstance(passengers, int)
        or not 1 <= passengers <= 9
    ):
        raise ConfigError(f"{where}.passengers: expected an integer from 1 to 9")

    cabin = item.get("cabin")
    if cabin not in CABINS:
        raise ConfigError(f"{where}.cabin: expected one of {', '.join(CABINS)}")

    raw_target = item.get("targetPrice")
    target_price: float | None
    if raw_target is None:
        target_price = None
    else:
        target_price = _number(raw_target, f"{where}.targetPrice", minimum=0.01)
        target_price = round(target_price, 2)

    currency = item.get("currency")
    if not isinstance(currency, str) or not CURRENCY_RE.fullmatch(currency):
        raise ConfigError(
            f"{where}.currency: expected a three-letter ISO currency code"
        )

    enabled = item.get("enabled")
    if not isinstance(enabled, bool):
        raise ConfigError(f"{where}.enabled: expected true or false")

    return Route(
        id=route_id,
        label=label,
        origin=origin,
        destination=destination,
        departure_date=departure_date,
        return_date=return_date,
        trip_type=trip_type,
        passengers=passengers,
        cabin=cabin,
        target_price=target_price,
        currency=currency,
        enabled=enabled,
    )


def load_routes(path: Path) -> list[Route]:
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise ConfigError(f"route file not found: {path}") from exc
    except json.JSONDecodeError as exc:
        raise ConfigError(
            f"{path}: invalid JSON at line {exc.lineno}, column {exc.colno}"
        ) from exc

    if not isinstance(raw, list):
        raise ConfigError(f"{path}: expected a JSON array of routes")

    routes: list[Route] = []
    seen: set[str] = set()
    for index, item in enumerate(raw):
        route = _parse_route(item, index)
        if route.id in seen:
            raise ConfigError(f"duplicate route id: {route.id}")
        seen.add(route.id)
        routes.append(route)
    return routes

