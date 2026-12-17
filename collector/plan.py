from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .config import ConfigError, load_routes


class PlanError(ValueError):
    """Raised when the collection plan cannot be used."""


def load_plan(path: Path) -> list[str]:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise PlanError(f"collection plan not found: {path}") from exc
    except json.JSONDecodeError as exc:
        raise PlanError(
            f"{path}: invalid JSON at line {exc.lineno}, column {exc.colno}"
        ) from exc
    if not isinstance(payload, dict):
        raise PlanError(f"{path}: expected a JSON object")
    sequence = payload.get("sequence")
    if (
        not isinstance(sequence, list)
        or not sequence
        or not all(isinstance(item, str) and item.strip() for item in sequence)
    ):
        raise PlanError(f"{path}: sequence must be a non-empty array of route IDs")
    return [item.strip() for item in sequence]


def select_route(
    sequence: list[str],
    run_number: int,
    enabled_route_ids: set[str] | None = None,
) -> str:
    if not sequence:
        raise PlanError("collection plan sequence is empty")
    if run_number < 1:
        raise PlanError("run number must be >= 1")
    if enabled_route_ids is not None:
        sequence = [
            route_id for route_id in sequence if route_id in enabled_route_ids
        ]
        if not sequence:
            raise PlanError("collection plan has no enabled routes")
    return sequence[(run_number - 1) % len(sequence)]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Resolve the route for one collection slot."
    )
    parser.add_argument("--plan", required=True)
    parser.add_argument("--routes", required=True)
    parser.add_argument("--run-number", type=int, required=True)
    args = parser.parse_args(argv)
    try:
        sequence = load_plan(Path(args.plan))
        routes = load_routes(Path(args.routes))
        known_ids = {route.id for route in routes}
        unknown_ids = [route_id for route_id in sequence if route_id not in known_ids]
        if unknown_ids:
            raise PlanError(
                "collection plan references unknown routes: "
                + ", ".join(unknown_ids)
            )
        enabled_ids = {route.id for route in routes if route.enabled}
        print(select_route(sequence, args.run_number, enabled_ids))
    except (OSError, PlanError, ConfigError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
