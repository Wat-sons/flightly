from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from collector import __main__ as collect_main
from collector.amadeus import AmadeusError


ROOT = Path(__file__).resolve().parent.parent
CREDENTIALS = {
    "AMADEUS_CLIENT_ID": "test-id",
    "AMADEUS_CLIENT_SECRET": "test-secret",
    "AMADEUS_ENV": "test",
}


def _offer(price: float) -> dict:
    return {
        "flightId": "CX520:HKG-NRT:2027-04-03T09:00:00",
        "price": price,
        "currency": "HKD",
        "validatingAirlines": ["CX"],
        "lastTicketingDate": "2027-03-20",
        "seatsRemaining": 4,
        "itineraries": [
            {
                "duration": "PT4H30M",
                "segments": [
                    {
                        "carrierCode": "CX",
                        "number": "520",
                        "flightNumber": "CX520",
                        "origin": "HKG",
                        "destination": "NRT",
                        "departureAt": "2027-04-03T09:00:00",
                        "arrivalAt": "2027-04-03T14:30:00",
                    }
                ],
            }
        ],
    }


class FakeAmadeus:
    fail = False

    def __init__(self, *args, **kwargs) -> None:
        self.source = "amadeus_test"

    def search(self, route):
        if self.fail:
            raise AmadeusError("simulated API outage")
        return [_offer(3900.0)]


class CollectTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name)
        (self.root / "config").mkdir()
        routes = json.loads((ROOT / "config" / "routes.json").read_text(encoding="utf-8"))
        routes[0]["enabled"] = True
        routes[0]["targetPrice"] = 5000
        routes = [routes[0]]
        self.route_id = routes[0]["id"]
        (self.root / "config" / "routes.json").write_text(
            json.dumps(routes), encoding="utf-8"
        )
        self.env = {**CREDENTIALS}
        self.patch = patch.object(collect_main, "ROOT", self.root)
        self.client_patch = patch.object(collect_main, "AmadeusClient", FakeAmadeus)
        self.patch.start()
        self.client_patch.start()

    def tearDown(self) -> None:
        self.client_patch.stop()
        self.patch.stop()
        self.temporary.cleanup()

    def test_collect_writes_history_latest_stats_and_alerts(self) -> None:
        FakeAmadeus.fail = False
        code = collect_main.collect(
            env=self.env, now="2026-12-01T00:00:00Z"
        )
        self.assertEqual(code, 0)
        data = self.root / "data"
        latest = json.loads((data / "latest.json").read_text(encoding="utf-8"))
        self.assertEqual(latest["routes"][0]["currentPrice"], 3900.0)
        self.assertEqual(latest["routes"][0]["status"], "observed")
        self.assertEqual(latest["routes"][0]["source"], "amadeus_test")
        self.assertEqual(latest["lastSuccessfulAt"], "2026-12-01T00:00:00Z")
        history = (
            data / "history" / f"{self.route_id}.jsonl"
        ).read_text(encoding="utf-8").splitlines()
        self.assertEqual(len(history), 1)
        analytics = json.loads((data / "analytics.json").read_text(encoding="utf-8"))
        self.assertEqual(analytics["routes"][0]["sampleCount"], 1)
        self.assertTrue(analytics["routes"][0]["belowTarget"])
        self.assertEqual(len(analytics["alerts"]["events"]), 1)
        self.assertEqual(len(analytics["runs"]), 1)
        self.assertTrue(analytics["runs"][0]["complete"])
        self.assertEqual(analytics["runs"][0]["successCount"], 1)
        routes = json.loads((data / "routes.json").read_text(encoding="utf-8"))
        self.assertEqual(routes[0]["id"], self.route_id)
        for name in ("routes.json", "latest.json", "analytics.json"):
            self.assertTrue((data / name).exists())

    def test_failed_collection_keeps_last_successful_data(self) -> None:
        FakeAmadeus.fail = False
        collect_main.collect(env=self.env, now="2026-12-01T00:00:00Z")
        data = self.root / "data"
        before_latest = (data / "latest.json").read_text(encoding="utf-8")
        before_history = (data / "history" / f"{self.route_id}.jsonl").read_text(
            encoding="utf-8"
        )
        before_analytics = json.loads(
            (data / "analytics.json").read_text(encoding="utf-8")
        )

        FakeAmadeus.fail = True
        code = collect_main.collect(env=self.env, now="2026-12-02T00:00:00Z")
        self.assertEqual(code, 1)
        self.assertEqual((data / "latest.json").read_text(encoding="utf-8"), before_latest)
        self.assertEqual(
            (data / "history" / f"{self.route_id}.jsonl").read_text(encoding="utf-8"),
            before_history,
        )
        after_analytics = json.loads(
            (data / "analytics.json").read_text(encoding="utf-8")
        )
        self.assertEqual(after_analytics["routes"], before_analytics["routes"])
        self.assertEqual(after_analytics["alerts"], before_analytics["alerts"])
        self.assertEqual(len(after_analytics["runs"]), 2)
        self.assertFalse(after_analytics["runs"][-1]["complete"])
        self.assertEqual(after_analytics["runs"][-1]["failureCount"], 1)


if __name__ == "__main__":
    unittest.main()
