from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from collector.plan import PlanError, load_plan, select_route


ROOT = Path(__file__).resolve().parent.parent


class PlanTests(unittest.TestCase):
    def test_repository_plan_prioritizes_primary_and_covers_secondaries(self) -> None:
        sequence = load_plan(ROOT / "config" / "collection-plan.json")

        self.assertEqual(len(sequence), 10)
        counts: dict[str, int] = {}
        for route_id in sequence:
            counts[route_id] = counts.get(route_id, 0) + 1
        self.assertEqual(
            counts,
            {
                "tyn-foc-20270123": 6,
                "sjw-foc-20270130": 1,
                "wuh-foc-20270206": 1,
                "tyn-xmn-20270130": 1,
                "sjw-xmn-20270206": 1,
            },
        )

    def test_selection_rotates_by_run_number(self) -> None:
        sequence = ["a", "a", "b", "c"]

        self.assertEqual(select_route(sequence, 1), "a")
        self.assertEqual(select_route(sequence, 2), "a")
        self.assertEqual(select_route(sequence, 3), "b")
        self.assertEqual(select_route(sequence, 4), "c")
        self.assertEqual(select_route(sequence, 5), "a")

    def test_disabled_routes_are_skipped(self) -> None:
        sequence = ["a", "a", "b", "c"]
        enabled = {"a", "c"}

        self.assertEqual(select_route(sequence, 1, enabled), "a")
        self.assertEqual(select_route(sequence, 2, enabled), "a")
        self.assertEqual(select_route(sequence, 3, enabled), "c")
        self.assertEqual(select_route(sequence, 4, enabled), "a")

        with self.assertRaises(PlanError):
            select_route(sequence, 1, set())

    def test_rejects_empty_or_invalid_plan(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "plan.json"
            for value in (
                {},
                {"sequence": []},
                {"sequence": [1, 2]},
                {"sequence": ["a", ""]},
            ):
                path.write_text(json.dumps(value), encoding="utf-8")
                with self.subTest(value=value):
                    with self.assertRaises(PlanError):
                        load_plan(path)
        with self.assertRaises(PlanError):
            select_route([], 1)


if __name__ == "__main__":
    unittest.main()
