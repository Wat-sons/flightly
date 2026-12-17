from __future__ import annotations

import unittest

from collector.notify import _app_url, _issue_body


class NotifyTests(unittest.TestCase):
    def test_issue_body_contains_marker_and_target(self) -> None:
        event = {
            "id": "alert-abc",
            "type": "price_below_target",
            "routeId": "hkg-nrt",
            "label": "Hong Kong → Tokyo",
            "origin": "HKG",
            "destination": "NRT",
            "price": 3900.0,
            "targetPrice": 4200.0,
            "currency": "HKD",
            "capturedAt": "2026-12-01T00:00:00Z",
            "source": "amadeus_test",
        }
        body = _issue_body(event, "https://example.test/flightly/", "owner")
        self.assertIn("<!-- flightly-alert:alert-abc -->", body)
        self.assertIn("@owner", body)
        self.assertIn("HKD 3,900.00", body)
        self.assertIn("HKD 4,200.00", body)
        self.assertIn("amadeus test", body)

    def test_default_app_url(self) -> None:
        self.assertEqual(
            _app_url("alice/flightly", {}),
            "https://alice.github.io/flightly/",
        )
        self.assertEqual(
            _app_url("alice/flightly", {"FLIGHTLY_APP_URL": "https://fares.example"}),
            "https://fares.example/",
        )


if __name__ == "__main__":
    unittest.main()

