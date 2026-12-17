from __future__ import annotations

import json
import unittest
from datetime import date
from typing import Any

from collector.config import Route
from collector.flyai import CliResult, FlyAIClient, FlyAIError


def _route(**overrides: Any) -> Route:
    values: dict[str, Any] = {
        "id": "tyn-foc-20270123",
        "label": "太原 → 福州 · 1月23日",
        "origin": "TYN",
        "destination": "FOC",
        "departure_date": date(2027, 1, 23),
        "return_date": None,
        "trip_type": "one_way",
        "passengers": 1,
        "cabin": "ECONOMY",
        "target_price": None,
        "currency": "CNY",
        "enabled": True,
    }
    values.update(overrides)
    return Route(**values)


def _segment(
    flight_no: str,
    dep_code: str,
    arr_code: str,
    dep_at: str,
    arr_at: str,
) -> dict[str, Any]:
    return {
        "marketingTransportNo": flight_no,
        "depCityCode": dep_code,
        "arrCityCode": arr_code,
        "depDateTime": dep_at,
        "arrDateTime": arr_at,
    }


def _item(
    price: Any,
    *journeys: list[dict[str, Any]],
    journey_type: str = "直达",
) -> dict[str, Any]:
    return {
        "ticketPrice": price,
        "journeys": [
            {"journeyType": journey_type, "segments": segments}
            for segments in (journeys or ([],))
        ],
    }


def _payload(*items: dict[str, Any], status: int = 0, message: str = "success") -> str:
    return json.dumps(
        {
            "status": status,
            "message": message,
            "data": {"itemList": list(items)},
        },
        ensure_ascii=False,
    )


class FakeRunner:
    def __init__(self, result: CliResult) -> None:
        self.result = result
        self.calls: list[tuple[list[str], dict[str, str], float]] = []

    def __call__(
        self, args: list[str], env: dict[str, str], timeout: float
    ) -> CliResult:
        self.calls.append((list(args), dict(env), timeout))
        return self.result


class SequenceRunner:
    def __init__(self, *results: CliResult) -> None:
        self.results = list(results)
        self.calls: list[tuple[list[str], dict[str, str], float]] = []

    def __call__(
        self, args: list[str], env: dict[str, str], timeout: float
    ) -> CliResult:
        self.calls.append((list(args), dict(env), timeout))
        if not self.results:
            raise AssertionError("sequence runner exhausted")
        return self.results.pop(0)


class FlyAIClientTests(unittest.TestCase):
    def test_search_requests_direct_economy_with_api_key(self) -> None:
        runner = FakeRunner(
            CliResult(
                0,
                _payload(
                    _item(
                        "548.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                    )
                ),
                "",
            )
        )
        client = FlyAIClient(api_key="test-key", runner=runner)

        offers = client.search(_route())

        self.assertEqual(client.source, "fliggy_flyai")
        self.assertEqual(len(runner.calls), 1)
        args, env, _ = runner.calls[0]
        self.assertEqual(args[0], "flyai")
        self.assertEqual(args[1], "search-flight")
        for flag, value in (
            ("--origin", "Taiyuan Wusu International Airport"),
            ("--destination", "Fuzhou Changle International Airport"),
            ("--dep-date", "2027-01-23"),
            ("--journey-type", "1"),
            ("--seat-class-name", "economy"),
            ("--sort-type", "3"),
        ):
            self.assertIn(flag, args)
            self.assertEqual(args[args.index(flag) + 1], value)
        self.assertNotIn("--back-date", args)
        self.assertEqual(env["FLYAI_API_KEY"], "test-key")
        self.assertNotIn("test-key", args)
        self.assertEqual(
            offers,
            [
                {
                    "flightId": "MU6249:TYN-FOC:2027-01-23 17:40:00",
                    "price": 548.0,
                    "currency": "CNY",
                }
            ],
        )

    def test_unknown_airport_names_fall_back_to_iata_codes(self) -> None:
        runner = FakeRunner(CliResult(0, _payload(), ""))
        client = FlyAIClient(
            api_key="test-key",
            runner=runner,
            airport_names={},
        )

        self.assertEqual(client.search(_route()), [])

        args = runner.calls[0][0]
        self.assertEqual(args[args.index("--origin") + 1], "TYN")
        self.assertEqual(args[args.index("--destination") + 1], "FOC")

    def test_normalises_sorting_dedupes_and_transfer_flight_ids(self) -> None:
        runner = FakeRunner(
            CliResult(
                0,
                _payload(
                    _item(
                        "880.00",
                        [
                            _segment(
                                "SC2268",
                                "TYN",
                                "CKG",
                                "2027-01-23 17:55:00",
                                "2027-01-23 20:15:00",
                            ),
                            _segment(
                                "SC5289",
                                "CKG",
                                "FOC",
                                "2027-01-24 18:30:00",
                                "2027-01-24 20:45:00",
                            ),
                        ],
                        journey_type="中转",
                    ),
                    _item(
                        "548.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                    ),
                    _item(
                        "560.00",
                        [
                            _segment(
                                "HU7623",
                                "TYN",
                                "FOC",
                                "2027-01-23 08:05:00",
                                "2027-01-23 12:40:00",
                            )
                        ],
                    ),
                    _item(
                        "500.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                    ),
                    _item("not-a-price", []),
                    _item("499.00", []),
                ),
                "",
            )
        )
        client = FlyAIClient(api_key="test-key", runner=runner)

        offers = client.search(_route())

        self.assertEqual(
            [offer["price"] for offer in offers],
            [500.0, 560.0, 880.0],
        )
        self.assertEqual(offers[0]["flightId"], "MU6249:TYN-FOC:2027-01-23 17:40:00")
        self.assertEqual(
            offers[2]["flightId"],
            "SC2268:TYN-CKG:2027-01-23 17:55:00|"
            "SC5289:CKG-FOC:2027-01-24 18:30:00",
        )
        self.assertTrue(all(offer["currency"] == "CNY" for offer in offers))

    def test_filters_out_nearby_airport_and_wrong_origin_results(self) -> None:
        runner = FakeRunner(
            CliResult(
                0,
                _payload(
                    _item(
                        "610.00",
                        [
                            _segment(
                                "PN6549",
                                "TYN",
                                "JJN",
                                "2027-01-23 06:30:00",
                                "2027-01-23 11:00:00",
                            )
                        ],
                    ),
                    _item(
                        "500.00",
                        [
                            _segment(
                                "XX100",
                                "SHA",
                                "FOC",
                                "2027-01-23 08:00:00",
                                "2027-01-23 10:00:00",
                            )
                        ],
                    ),
                    _item(
                        "548.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                    ),
                ),
                "",
            )
        )
        client = FlyAIClient(api_key="test-key", runner=runner)

        offers = client.search(_route(destination="FOC"))

        self.assertEqual(len(offers), 1)
        self.assertEqual(
            offers[0]["flightId"],
            "MU6249:TYN-FOC:2027-01-23 17:40:00",
        )

    def test_retries_transient_no_inventory_error(self) -> None:
        runner = SequenceRunner(
            CliResult(
                0,
                _payload(
                    status=1,
                    message="机票：本次查询范围内暂无票源。已下发筛选条件（仅直飞），可能影响结果",
                ),
                "",
            ),
            CliResult(
                0,
                _payload(
                    _item(
                        "548.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                    )
                ),
                "",
            ),
        )
        sleeps: list[float] = []
        client = FlyAIClient(
            api_key="test-key",
            runner=runner,
            retry_attempts=2,
            retry_delay=3.0,
            sleep=sleeps.append,
        )

        offers = client.search(_route())

        self.assertEqual(len(offers), 1)
        self.assertEqual(len(runner.calls), 2)
        self.assertEqual(sleeps, [3.0])

    def test_retries_rate_limited_cli_result(self) -> None:
        runner = SequenceRunner(
            CliResult(
                1,
                "MCP HTTP 429: Body: "
                '{"jsonrpc":"2.0","error":{"code":-32603,"message":"Rate limit exceeded"}}',
                "",
            ),
            CliResult(
                0,
                _payload(
                    _item(
                        "548.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                    )
                ),
                "",
            ),
        )
        sleeps: list[float] = []
        client = FlyAIClient(
            api_key="test-key",
            runner=runner,
            retry_attempts=2,
            retry_delay=2.0,
            sleep=sleeps.append,
        )

        offers = client.search(_route())

        self.assertEqual(len(offers), 1)
        self.assertEqual(len(runner.calls), 2)
        self.assertEqual(sleeps, [2.0])

    def test_transient_failure_exhausts_attempts(self) -> None:
        runner = SequenceRunner(
            CliResult(0, _payload(status=1, message="暂无票源"), ""),
            CliResult(0, _payload(status=1, message="暂无票源"), ""),
        )
        sleeps: list[float] = []
        client = FlyAIClient(
            api_key="test-key",
            runner=runner,
            retry_attempts=2,
            retry_delay=1.0,
            sleep=sleeps.append,
        )

        with self.assertRaises(FlyAIError) as context:
            client.search(_route())

        self.assertIn("暂无票源", str(context.exception))
        self.assertEqual(len(runner.calls), 2)
        self.assertEqual(sleeps, [1.0])

    def test_round_trip_passes_back_date_and_combines_journeys(self) -> None:
        runner = FakeRunner(
            CliResult(
                0,
                _payload(
                    _item(
                        "1100.00",
                        [
                            _segment(
                                "MU6249",
                                "TYN",
                                "FOC",
                                "2027-01-23 17:40:00",
                                "2027-01-23 20:10:00",
                            )
                        ],
                        [
                            _segment(
                                "MU6250",
                                "FOC",
                                "TYN",
                                "2027-01-30 09:00:00",
                                "2027-01-30 11:30:00",
                            )
                        ],
                    )
                ),
                "",
            )
        )
        client = FlyAIClient(api_key="test-key", runner=runner)
        route = _route(
            trip_type="round_trip",
            return_date=date(2027, 1, 30),
        )

        offers = client.search(route)

        args = runner.calls[0][0]
        self.assertIn("--back-date", args)
        self.assertEqual(args[args.index("--back-date") + 1], "2027-01-30")
        self.assertEqual(
            offers[0]["flightId"],
            "MU6249:TYN-FOC:2027-01-23 17:40:00|"
            "MU6250:FOC-TYN:2027-01-30 09:00:00",
        )

    def test_all_journey_mode_omits_direct_filter(self) -> None:
        runner = FakeRunner(CliResult(0, _payload(), ""))
        client = FlyAIClient(
            api_key="test-key",
            runner=runner,
            journey_type="all",
        )

        self.assertEqual(client.search(_route()), [])

        args = runner.calls[0][0]
        self.assertNotIn("--journey-type", args)

    def test_rejects_missing_api_key_before_running(self) -> None:
        runner = FakeRunner(CliResult(0, _payload(), ""))

        with self.assertRaises(FlyAIError) as context:
            FlyAIClient(api_key="  ", runner=runner)

        self.assertIn("FLYAI_API_KEY", str(context.exception))
        self.assertEqual(runner.calls, [])

    def test_cli_failure_includes_stderr_without_api_key(self) -> None:
        runner = FakeRunner(CliResult(1, "", "authentication failed"))
        client = FlyAIClient(api_key="test-key", runner=runner)

        with self.assertRaises(FlyAIError) as context:
            client.search(_route())

        message = str(context.exception)
        self.assertIn("authentication failed", message)
        self.assertNotIn("test-key", message)
        self.assertEqual(len(runner.calls), 1)

    def test_invalid_json_raises_flyai_error(self) -> None:
        runner = FakeRunner(CliResult(0, "not json", ""))
        client = FlyAIClient(api_key="test-key", runner=runner)

        with self.assertRaises(FlyAIError) as context:
            client.search(_route())

        self.assertIn("invalid JSON", str(context.exception))

    def test_error_status_raises_flyai_error(self) -> None:
        runner = FakeRunner(
            CliResult(
                0,
                _payload(status=1, message="quota exceeded"),
                "",
            )
        )
        client = FlyAIClient(api_key="test-key", runner=runner)

        with self.assertRaises(FlyAIError) as context:
            client.search(_route())

        self.assertIn("quota exceeded", str(context.exception))

    def test_rejects_non_cny_route(self) -> None:
        runner = FakeRunner(CliResult(0, _payload(), ""))
        client = FlyAIClient(api_key="test-key", runner=runner)

        with self.assertRaises(FlyAIError) as context:
            client.search(_route(currency="HKD"))

        self.assertIn("CNY", str(context.exception))
        self.assertEqual(runner.calls, [])

    def test_rejects_multiple_passengers(self) -> None:
        runner = FakeRunner(CliResult(0, _payload(), ""))
        client = FlyAIClient(api_key="test-key", runner=runner)

        with self.assertRaises(FlyAIError) as context:
            client.search(_route(passengers=2))

        self.assertIn("one passenger", str(context.exception))
        self.assertEqual(runner.calls, [])

    def test_rejects_unsupported_cabin(self) -> None:
        runner = FakeRunner(CliResult(0, _payload(), ""))
        client = FlyAIClient(api_key="test-key", runner=runner)

        with self.assertRaises(FlyAIError) as context:
            client.search(_route(cabin="PREMIUM_ECONOMY"))

        self.assertIn("cabin", str(context.exception).lower())
        self.assertEqual(runner.calls, [])


if __name__ == "__main__":
    unittest.main()
