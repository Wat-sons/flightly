from __future__ import annotations

import unittest
from datetime import date

from collector.analytics import (
    build_stats,
    select_history_for_current_sources,
)
from collector.config import Route


class AnalyticsTests(unittest.TestCase):
    def setUp(self) -> None:
        self.route = Route(
            id="hkg-nrt",
            label="Test route",
            origin="HKG",
            destination="NRT",
            departure_date=date(2027, 4, 3),
            return_date=date(2027, 4, 10),
            trip_type="round_trip",
            passengers=1,
            cabin="ECONOMY",
            target_price=120.0,
            currency="USD",
            enabled=True,
        )
        self.history = [
            self._record("2026-12-01T00:00:00Z", 100.0),
            self._record("2026-12-02T00:00:00Z", 140.0),
            self._record("2026-12-03T00:00:00Z", 130.0),
        ]

    @staticmethod
    def _record(captured_at: str, price: float) -> dict:
        return {
            "observationId": captured_at,
            "capturedAt": captured_at,
            "routeId": "hkg-nrt",
            "source": "amadeus_test",
            "currency": "USD",
            "price": price,
            "flightId": "CX520",
        }

    def test_stats_use_every_actual_observation(self) -> None:
        stats = build_stats(self.history, [self.route])
        item = stats["routes"][0]
        self.assertEqual(item["lowestPrice"], 100.0)
        self.assertEqual(item["highestPrice"], 140.0)
        self.assertEqual(item["averagePrice"], 123.33)
        self.assertEqual(item["currentPrice"], 130.0)
        self.assertEqual(item["changeAmount"], -10.0)
        self.assertEqual(item["changePercent"], -7.14)
        self.assertEqual(item["sampleCount"], 3)
        self.assertEqual(item["targetPrice"], 120.0)
        self.assertFalse(item["belowTarget"])
        self.assertEqual(item["source"], "amadeus_test")
        self.assertEqual(stats["lastSuccessfulAt"], "2026-12-03T00:00:00Z")

    def test_stats_sort_observations_before_calculating_change(self) -> None:
        stats = build_stats(list(reversed(self.history)), [self.route])
        item = stats["routes"][0]
        self.assertEqual(item["currentPrice"], 130.0)
        self.assertEqual(item["changeAmount"], -10.0)

    def test_single_sample_has_no_change(self) -> None:
        stats = build_stats(self.history[:1], [self.route])
        item = stats["routes"][0]
        self.assertIsNone(item["changeAmount"])
        self.assertIsNone(item["changePercent"])

    def test_target_comparison(self) -> None:
        stats = build_stats(self.history[:1], [self.route])
        self.assertTrue(stats["routes"][0]["belowTarget"])

    def test_sandbox_history_is_excluded_after_switching_to_production(self) -> None:
        production = self._record("2026-12-04T00:00:00Z", 150.0)
        production["source"] = "amadeus_production"
        scoped = select_history_for_current_sources(
            [*self.history, production], {"hkg-nrt": "amadeus_production"}
        )
        self.assertEqual([record["source"] for record in scoped], ["amadeus_production"])
        stats = build_stats(scoped, [self.route])
        self.assertEqual(stats["routes"][0]["averagePrice"], 150.0)


if __name__ == "__main__":
    unittest.main()
