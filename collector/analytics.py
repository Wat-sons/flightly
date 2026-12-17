from __future__ import annotations

from collections import defaultdict
from decimal import Decimal, ROUND_HALF_UP
from typing import Any, Iterable

from .config import Route


def _money(value: float) -> float:
    return float(Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def _percent(change: Decimal, previous: Decimal) -> float | None:
    if previous == 0:
        return None
    return float(
        (change / previous * 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    )


def _sort_key(record: dict[str, Any]) -> str:
    return str(record.get("capturedAt", ""))


def group_history(
    history: Iterable[dict[str, Any]],
) -> dict[str, list[dict[str, Any]]]:
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for record in history:
        route_id = record.get("routeId")
        if isinstance(route_id, str):
            grouped[route_id].append(record)
    for records in grouped.values():
        records.sort(key=_sort_key)
    return dict(grouped)


def select_history_for_current_sources(
    history: Iterable[dict[str, Any]], source_by_route: dict[str, str]
) -> list[dict[str, Any]]:
    """Keep only records from the source that currently backs each route.

    Per-route history JSONL files stay append-only and can contain both sandbox and production
    observations. The public analytics must not average those two environments
    together, so the UI-facing files use only the active source per route.
    """
    selected: list[dict[str, Any]] = []
    for record in history:
        route_id = record.get("routeId")
        if isinstance(route_id, str) and source_by_route.get(route_id) == record.get("source"):
            selected.append(record)
    return selected


def build_stats(
    history: Iterable[dict[str, Any]], routes: Iterable[Route]
) -> dict[str, Any]:
    history = list(history)
    grouped = group_history(history)
    config_by_id = {route.id: route for route in routes}
    route_stats: list[dict[str, Any]] = []

    for route_id in sorted(grouped):
        records = [
            record
            for record in grouped[route_id]
            if isinstance(record.get("price"), (int, float))
        ]
        if not records:
            continue
        route = config_by_id.get(route_id)
        prices = [Decimal(str(record["price"])) for record in records]
        current = prices[-1]
        previous = prices[-2] if len(prices) > 1 else None
        previous_record = records[-2] if len(records) > 1 else None
        change = current - previous if previous is not None else None

        minimum = min(prices)
        maximum = max(prices)
        minimum_record = next(
            record for record in records if Decimal(str(record["price"])) == minimum
        )
        maximum_record = next(
            record for record in records if Decimal(str(record["price"])) == maximum
        )
        average = (sum(prices) / Decimal(len(prices))).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        latest = records[-1]
        target = route.target_price if route is not None else None
        route_stats.append(
            {
                "routeId": route_id,
                "source": latest.get("source"),
                "currency": latest.get("currency"),
                "currentPrice": _money(float(current)),
                "currentFlightId": latest.get("flightId"),
                "previousPrice": _money(float(previous)) if previous is not None else None,
                "previousAt": previous_record.get("capturedAt")
                if previous_record is not None
                else None,
                "changeAmount": _money(float(change)) if change is not None else None,
                "changePercent": _percent(change, previous)
                if change is not None and previous is not None
                else None,
                "lowestPrice": _money(float(minimum)),
                "lowestAt": minimum_record.get("capturedAt"),
                "highestPrice": _money(float(maximum)),
                "highestAt": maximum_record.get("capturedAt"),
                "averagePrice": _money(float(average)),
                "sampleCount": len(records),
                "lastSampleAt": latest.get("capturedAt"),
                "targetPrice": target,
                "belowTarget": target is not None and float(current) < target,
            }
        )

    generated_at = max(
        (str(record.get("capturedAt")) for record in history if record.get("capturedAt")),
        default=None,
    )
    return {
        "schemaVersion": 2,
        "lastSuccessfulAt": generated_at,
        "routes": route_stats,
    }
