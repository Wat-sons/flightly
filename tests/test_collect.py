from __future__ import annotations

import json
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from pathlib import Path
from unittest.mock import patch

from collector import __main__ as collect_main
from collector.amadeus import AmadeusError
from collector.flyai import FlyAIError


ROOT = Path(__file__).resolve().parent.parent
CREDENTIALS = {
    "FLIGHTLY_PROVIDER": "amadeus",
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


def _flyai_offer(price: float) -> dict:
    return {
        "flightId": "MU6249:TYN-FOC:2027-01-23 17:40:00",
        "price": price,
        "currency": "CNY",
    }


class FakeFlyAI:
    fail = False
    fail_message = "simulated FlyAI outage"
    return_empty = False
    init_kwargs: dict | None = None
    search_calls = 0

    def __init__(self, *args, **kwargs) -> None:
        FakeFlyAI.init_kwargs = dict(kwargs)
        self.source = "fliggy_flyai"

    def search(self, route):
        FakeFlyAI.search_calls += 1
        if self.fail:
            raise FlyAIError(FakeFlyAI.fail_message)
        if FakeFlyAI.return_empty:
            return []
        return [
            {
                "flightId": (
                    f"MU6249:{route.origin}-{route.destination}:"
                    f"{route.departure_date.isoformat()} 17:40:00"
                ),
                "price": 548.0,
                "currency": "CNY",
            }
        ]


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


class FlyAIProviderTests(unittest.TestCase):
    def setUp(self) -> None:
        FakeFlyAI.fail = False
        FakeFlyAI.fail_message = "simulated FlyAI outage"
        FakeFlyAI.return_empty = False
        FakeFlyAI.init_kwargs = None
        FakeFlyAI.search_calls = 0
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name)
        (self.root / "config").mkdir()
        routes = json.loads((ROOT / "config" / "routes.json").read_text(encoding="utf-8"))
        routes[0]["enabled"] = True
        self.route_id = routes[0]["id"]
        (self.root / "config" / "routes.json").write_text(
            json.dumps(routes), encoding="utf-8"
        )
        self.env = {
            "FLIGHTLY_PROVIDER": "flyai",
            "FLYAI_API_KEY": "test-key",
            "FLIGHTLY_ROUTE_IDS": self.route_id,
        }
        self.patch = patch.object(collect_main, "ROOT", self.root)
        self.flyai_patch = patch.object(collect_main, "FlyAIClient", FakeFlyAI)
        self.patch.start()
        self.flyai_patch.start()

    def tearDown(self) -> None:
        self.flyai_patch.stop()
        self.patch.stop()
        self.temporary.cleanup()

    def _run_collect(self, env: dict[str, str]):
        output = StringIO()
        with redirect_stdout(output), redirect_stderr(output):
            code = collect_main.collect(env=env, now="2026-12-01T00:00:00Z")
        return code, output.getvalue()

    def test_flyai_provider_is_selected_and_records_fliggy_source(self) -> None:
        code, output = self._run_collect(self.env)

        self.assertEqual(code, 0, output)
        data = self.root / "data"
        latest = json.loads((data / "latest.json").read_text(encoding="utf-8"))
        self.assertEqual(latest["routes"][0]["status"], "observed")
        self.assertEqual(latest["routes"][0]["source"], "fliggy_flyai")
        self.assertEqual(latest["routes"][0]["currentPrice"], 548.0)
        self.assertEqual(latest["routes"][0]["offers"][0]["source"], "fliggy_flyai")
        history = (
            data / "history" / f"{self.route_id}.jsonl"
        ).read_text(encoding="utf-8").splitlines()
        self.assertEqual(len(history), 1)
        record = json.loads(history[0])
        self.assertEqual(record["source"], "fliggy_flyai")
        self.assertEqual(record["price"], 548.0)
        analytics = json.loads((data / "analytics.json").read_text(encoding="utf-8"))
        self.assertEqual(analytics["runs"][0]["source"], "fliggy_flyai")
        self.assertEqual(analytics["routes"][0]["sampleCount"], 1)

    def test_flyai_provider_requires_api_key(self) -> None:
        code, output = self._run_collect({"FLIGHTLY_PROVIDER": "flyai"})

        self.assertEqual(code, 2)
        self.assertIn("FLYAI_API_KEY", output)
        self.assertFalse((self.root / "data" / "latest.json").exists())

    def test_flyai_retry_settings_come_from_environment(self) -> None:
        self.env["FLIGHTLY_FLYAI_ATTEMPTS"] = "1"
        self.env["FLIGHTLY_FLYAI_RETRY_DELAY"] = "0.25"

        code, output = self._run_collect(self.env)

        self.assertEqual(code, 0, output)
        self.assertIsNotNone(FakeFlyAI.init_kwargs)
        assert FakeFlyAI.init_kwargs is not None
        self.assertEqual(FakeFlyAI.init_kwargs["retry_attempts"], 1)
        self.assertEqual(FakeFlyAI.init_kwargs["retry_delay"], 0.25)

    def test_flyai_route_filter_queries_only_selected_route(self) -> None:
        self.env["FLIGHTLY_ROUTE_IDS"] = "sjw-foc-20270130"

        code, output = self._run_collect(self.env)

        self.assertEqual(code, 0, output)
        latest = json.loads((self.root / "data" / "latest.json").read_text(encoding="utf-8"))
        statuses = {route["routeId"]: route["status"] for route in latest["routes"]}
        self.assertEqual(statuses["tyn-foc-20270123"], "pending")
        self.assertEqual(statuses["sjw-foc-20270130"], "observed")
        self.assertEqual(FakeFlyAI.search_calls, 1)

    def test_default_provider_is_flyai_and_requires_key(self) -> None:
        code, output = self._run_collect({})

        self.assertEqual(code, 2)
        self.assertIn("FLYAI_API_KEY", output)
        self.assertFalse((self.root / "data" / "latest.json").exists())

    def test_unknown_provider_is_rejected(self) -> None:
        code, output = self._run_collect({"FLIGHTLY_PROVIDER": "unknown"})

        self.assertEqual(code, 2)
        self.assertIn("FLIGHTLY_PROVIDER", output)
        self.assertFalse((self.root / "data" / "latest.json").exists())

    def test_flyai_search_failure_keeps_last_data(self) -> None:
        code, output = self._run_collect(self.env)
        self.assertEqual(code, 0, output)
        data = self.root / "data"
        before_latest = (data / "latest.json").read_text(encoding="utf-8")
        FakeFlyAI.fail = True
        output = StringIO()
        with redirect_stdout(output), redirect_stderr(output):
            code = collect_main.collect(
                env=self.env, now="2026-12-02T00:00:00Z"
            )

        self.assertEqual(code, 1)
        self.assertEqual((data / "latest.json").read_text(encoding="utf-8"), before_latest)
        analytics = json.loads((data / "analytics.json").read_text(encoding="utf-8"))
        self.assertFalse(analytics["runs"][-1]["complete"])
        self.assertEqual(analytics["runs"][-1]["failureCount"], 1)

    def test_flyai_source_empty_is_recorded_without_failing_the_workflow(self) -> None:
        code, output = self._run_collect(self.env)
        self.assertEqual(code, 0, output)
        data = self.root / "data"
        before_latest = (data / "latest.json").read_text(encoding="utf-8")

        FakeFlyAI.fail = True
        FakeFlyAI.fail_message = (
            "FlyAI CLI failed (exit 1): 机票：本次查询范围内暂无票源。"
        )
        output = StringIO()
        with redirect_stdout(output), redirect_stderr(output):
            code = collect_main.collect(
                env=self.env, now="2026-12-02T00:00:00Z"
            )

        self.assertEqual(code, 0, output.getvalue())
        self.assertIn("No bookable fares", output.getvalue())
        self.assertEqual((data / "latest.json").read_text(encoding="utf-8"), before_latest)
        analytics = json.loads((data / "analytics.json").read_text(encoding="utf-8"))
        self.assertFalse(analytics["runs"][-1]["complete"])
        self.assertEqual(analytics["runs"][-1]["failureCount"], 1)

    def test_flyai_empty_offer_list_does_not_fail_the_workflow(self) -> None:
        code, output = self._run_collect(self.env)
        self.assertEqual(code, 0, output)

        FakeFlyAI.return_empty = True
        output = StringIO()
        with redirect_stdout(output), redirect_stderr(output):
            code = collect_main.collect(
                env=self.env, now="2026-12-02T00:00:00Z"
            )

        self.assertEqual(code, 0, output.getvalue())
        self.assertIn("No bookable fares", output.getvalue())
        analytics = json.loads(
            (self.root / "data" / "analytics.json").read_text(encoding="utf-8")
        )
        self.assertEqual(analytics["runs"][-1]["failureCount"], 1)


if __name__ == "__main__":
    unittest.main()
