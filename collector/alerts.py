from __future__ import annotations

import hashlib
from typing import Any, Iterable

from .config import Route


def _event_id(route_id: str, captured_at: str, price: float) -> str:
    digest = hashlib.sha1(
        f"{route_id}|{captured_at}|{price:.2f}".encode("utf-8")
    ).hexdigest()[:12]
    return f"alert-{digest}"


def update_alerts(
    previous: dict[str, Any],
    snapshots: Iterable[dict[str, Any]],
    routes: Iterable[Route],
) -> tuple[dict[str, Any], int]:
    """Update alert state from successful snapshots.

    An event is emitted only on the transition from "not below target" to
    "below target". Staying below target updates the state without creating a
    new event, so a user is not notified four times a day for the same dip.
    """
    routes_by_id = {route.id: route for route in routes}
    states: dict[str, Any] = dict(previous.get("states") or {})
    events: list[dict[str, Any]] = list(previous.get("events") or [])
    known_event_ids = {
        event.get("id") for event in events if isinstance(event.get("id"), str)
    }
    changed = False
    new_events = 0
    latest_capture: str | None = None

    for snapshot in snapshots:
        route_id = snapshot["routeId"]
        route = routes_by_id.get(route_id)
        if route is None or not route.enabled:
            continue
        captured_at = snapshot["capturedAt"]
        if latest_capture is None or captured_at > latest_capture:
            latest_capture = captured_at
        price = float(snapshot["price"])
        if route.target_price is None:
            if route_id in states:
                states.pop(route_id)
                changed = True
            continue

        target = float(route.target_price)
        below = price < target
        previous_state = states.get(route_id) or {}
        was_below = (
            previous_state.get("status") == "below"
            and previous_state.get("source") == snapshot.get("source")
        )
        next_state: dict[str, Any] = {
            "status": "below" if below else "above",
            "currentPrice": price,
            "targetPrice": target,
            "currency": route.currency,
            "source": snapshot.get("source"),
            "updatedAt": captured_at,
        }
        if below:
            if was_below:
                next_state["triggeredAt"] = previous_state.get("triggeredAt", captured_at)
                next_state["triggerPrice"] = previous_state.get(
                    "triggerPrice", price
                )
            else:
                next_state["triggeredAt"] = captured_at
                next_state["triggerPrice"] = price
                event_id = _event_id(route_id, captured_at, price)
                if event_id not in known_event_ids:
                    events.append(
                        {
                            "id": event_id,
                            "type": "price_below_target",
                            "routeId": route_id,
                            "label": route.label,
                            "origin": route.origin,
                            "destination": route.destination,
                            "price": price,
                            "targetPrice": target,
                            "currency": route.currency,
                            "capturedAt": captured_at,
                            "source": snapshot.get("source"),
                            "notifiedAt": None,
                        }
                    )
                    known_event_ids.add(event_id)
                    new_events += 1
        elif was_below:
            next_state["resolvedAt"] = captured_at

        if previous_state != next_state:
            states[route_id] = next_state
            changed = True

    known_ids = {route.id for route in routes}
    for route_id in list(states):
        if route_id not in known_ids:
            states.pop(route_id)
            changed = True

    if changed and latest_capture is not None:
        updated_at: str | None = latest_capture
    else:
        updated_at = previous.get("updatedAt")

    result = {
        "schemaVersion": 1,
        "updatedAt": updated_at,
        "states": states,
        "events": events,
    }
    return result, new_events
