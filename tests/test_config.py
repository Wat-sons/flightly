from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from collector.config import ConfigError, load_routes


ROOT = Path(__file__).resolve().parent.parent


class ConfigTests(unittest.TestCase):
    def test_repository_route_is_valid_and_enabled(self) -> None:
        routes = load_routes(ROOT / "config" / "routes.json")
        self.assertEqual(len(routes), 5)
        route = routes[0]
        self.assertEqual(route.id, "tyn-foc-20270123")
        self.assertEqual((route.origin, route.destination), ("TYN", "FOC"))
        self.assertEqual(route.departure_date.isoformat(), "2027-01-23")
        self.assertEqual(route.trip_type, "one_way")
        self.assertIsNone(route.return_date)
        self.assertIsNone(route.target_price)
        self.assertEqual(route.currency, "CNY")
        self.assertTrue(route.enabled)
        expected = {
            "tyn-foc-20270123": ("TYN", "FOC", "2027-01-23"),
            "sjw-foc-20270130": ("SJW", "FOC", "2027-01-30"),
            "wuh-foc-20270206": ("WUH", "FOC", "2027-02-06"),
            "tyn-xmn-20270130": ("TYN", "XMN", "2027-01-30"),
            "sjw-xmn-20270206": ("SJW", "XMN", "2027-02-06"),
        }
        self.assertEqual(
            {
                item.id: (
                    item.origin,
                    item.destination,
                    item.departure_date.isoformat(),
                )
                for item in routes
            },
            expected,
        )
        for item in routes:
            self.assertEqual(item.trip_type, "one_way")
            self.assertIsNone(item.return_date)
            self.assertIsNone(item.target_price)
            self.assertEqual(item.currency, "CNY")
            self.assertTrue(item.enabled)

    def _load(self, value: object):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "routes.json"
            path.write_text(json.dumps(value), encoding="utf-8")
            return load_routes(path)

    def test_rejects_return_date_on_one_way(self) -> None:
        with self.assertRaisesRegex(ConfigError, "returnDate"):
            self._load(
                [
                    {
                        "id": "a",
                        "origin": "HKG",
                        "destination": "NRT",
                        "departureDate": "2027-04-03",
                        "returnDate": "2027-04-10",
                        "tripType": "one_way",
                        "passengers": 1,
                        "cabin": "ECONOMY",
                        "targetPrice": 4200,
                        "currency": "HKD",
                        "enabled": True,
                    }
                ]
            )

    def test_rejects_unknown_field(self) -> None:
        with self.assertRaisesRegex(ConfigError, "unknown field"):
            self._load(
                [
                    {
                        "id": "a",
                        "origin": "HKG",
                        "destination": "NRT",
                        "departureDate": "2027-04-03",
                        "tripType": "one_way",
                        "passengers": 1,
                        "cabin": "ECONOMY",
                        "currency": "HKD",
                        "enabled": True,
                        "cheapest": True,
                    }
                ]
            )

    def test_round_trip_requires_return_after_departure(self) -> None:
        with self.assertRaisesRegex(ConfigError, "must be after"):
            self._load(
                [
                    {
                        "id": "a",
                        "origin": "HKG",
                        "destination": "NRT",
                        "departureDate": "2027-04-03",
                        "returnDate": "2027-04-03",
                        "tripType": "round_trip",
                        "passengers": 1,
                        "cabin": "ECONOMY",
                        "currency": "HKD",
                        "enabled": True,
                    }
                ]
            )


if __name__ == "__main__":
    unittest.main()
