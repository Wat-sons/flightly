from __future__ import annotations

import unittest
from datetime import date

from collector.alerts import update_alerts
from collector.config import Route


class AlertTests(unittest.TestCase):
    def setUp(self) -> None:
        self.route = Route(
            id="hkg-nrt",
            label="Hong Kong → Tokyo",
            origin="HKG",
            destination="NRT",
            departure_date=date(2027, 4, 3),
            return_date=date(2027, 4, 10),
            trip_type="round_trip",
            passengers=1,
            cabin="ECONOMY",
            target_price=500.0,
            currency="USD",
            enabled=True,
        )
        self.empty = {"schemaVersion": 1, "updatedAt": None, "states": {}, "events": []}

    @staticmethod
    def _snapshot(price: float, captured_at: str) -> dict:
        return {
            "capturedAt": captured_at,
            "routeId": "hkg-nrt",
            "source": "amadeus_test",
            "currency": "USD",
            "price": price,
            "flightId": "CX520",
        }

    def test_emits_only_on_transition_below_target(self) -> None:
        alerts, new_events = update_alerts(
            self.empty, [self._snapshot(520.0, "2026-12-01T00:00:00Z")], [self.route]
        )
        self.assertEqual(new_events, 0)
        self.assertEqual(alerts["states"]["hkg-nrt"]["status"], "above")

        alerts, new_events = update_alerts(
            alerts, [self._snapshot(480.0, "2026-12-02T00:00:00Z")], [self.route]
        )
        self.assertEqual(new_events, 1)
        self.assertEqual(alerts["states"]["hkg-nrt"]["status"], "below")
        self.assertEqual(len(alerts["events"]), 1)
        self.assertIsNone(alerts["events"][0]["notifiedAt"])

        # Still below target: update price, but do not notify again.
        alerts, new_events = update_alerts(
            alerts, [self._snapshot(470.0, "2026-12-03T00:00:00Z")], [self.route]
        )
        self.assertEqual(new_events, 0)
        self.assertEqual(len(alerts["events"]), 1)
        self.assertEqual(alerts["states"]["hkg-nrt"]["currentPrice"], 470.0)

    def test_retriggers_after_recovery(self) -> None:
        alerts, _ = update_alerts(
            self.empty, [self._snapshot(480.0, "2026-12-02T00:00:00Z")], [self.route]
        )
        alerts, new_events = update_alerts(
            alerts, [self._snapshot(540.0, "2026-12-03T00:00:00Z")], [self.route]
        )
        self.assertEqual(new_events, 0)
        self.assertEqual(alerts["states"]["hkg-nrt"]["status"], "above")
        self.assertIn("resolvedAt", alerts["states"]["hkg-nrt"])

        alerts, new_events = update_alerts(
            alerts, [self._snapshot(450.0, "2026-12-04T00:00:00Z")], [self.route]
        )
        self.assertEqual(new_events, 1)
        self.assertEqual(len(alerts["events"]), 2)

    def test_no_target_removes_state(self) -> None:
        route = Route(
            **{
                **self.route.__dict__,
                "target_price": None,
            }
        )
        alerts, _ = update_alerts(
            self.empty, [self._snapshot(480.0, "2026-12-02T00:00:00Z")], [route]
        )
        self.assertNotIn("hkg-nrt", alerts["states"])

    def test_source_change_starts_a_fresh_alert_state(self) -> None:
        alerts, _ = update_alerts(
            self.empty, [self._snapshot(480.0, "2026-12-02T00:00:00Z")], [self.route]
        )
        production = self._snapshot(470.0, "2026-12-03T00:00:00Z")
        production["source"] = "amadeus_production"
        alerts, new_events = update_alerts(alerts, [production], [self.route])
        self.assertEqual(new_events, 1)
        self.assertEqual(alerts["states"]["hkg-nrt"]["source"], "amadeus_production")
        self.assertEqual(alerts["events"][-1]["source"], "amadeus_production")


if __name__ == "__main__":
    unittest.main()
