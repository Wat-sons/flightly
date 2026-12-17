from __future__ import annotations

import json
import unittest
from datetime import date
from typing import Any

from collector.amadeus import AmadeusClient, HttpResponse
from collector.config import Route


TOKEN_BODY = {"access_token": "test-token", "expires_in": 1799}
OFFERS_BODY = {
    "data": [
        {
            "id": "1",
            "lastTicketingDate": "2027-03-20",
            "numberOfBookableSeats": 4,
            "validatingAirlineCodes": ["CX"],
            "itineraries": [
                {
                    "duration": "PT4H30M",
                    "segments": [
                        {
                            "departure": {
                                "iataCode": "HKG",
                                "at": "2027-04-03T09:00:00",
                            },
                            "arrival": {
                                "iataCode": "NRT",
                                "at": "2027-04-03T14:30:00",
                            },
                            "carrierCode": "CX",
                            "number": "520",
                            "aircraft": {"code": "359"},
                            "duration": "PT4H30M",
                        }
                    ],
                },
                {
                    "duration": "PT4H45M",
                    "segments": [
                        {
                            "departure": {
                                "iataCode": "NRT",
                                "at": "2027-04-10T16:00:00",
                            },
                            "arrival": {
                                "iataCode": "HKG",
                                "at": "2027-04-10T20:45:00",
                            },
                            "carrierCode": "CX",
                            "number": "521",
                            "aircraft": {"code": "359"},
                            "duration": "PT4H45M",
                        }
                    ],
                },
            ],
            "price": {"currency": "HKD", "grandTotal": "5000.50"},
        },
        {
            "id": "2",
            "itineraries": [
                {
                    "segments": [
                        {
                            "departure": {
                                "iataCode": "HKG",
                                "at": "2027-04-03T10:00:00",
                            },
                            "arrival": {
                                "iataCode": "NRT",
                                "at": "2027-04-03T15:30:00",
                            },
                            "carrierCode": "CX",
                            "number": "520",
                            "duration": "PT4H30M",
                        },
                        {
                            "departure": {
                                "iataCode": "NRT",
                                "at": "2027-04-10T17:00:00",
                            },
                            "arrival": {
                                "iataCode": "HKG",
                                "at": "2027-04-10T21:45:00",
                            },
                            "carrierCode": "CX",
                            "number": "521",
                            "duration": "PT4H45M",
                        },
                    ]
                }
            ],
            "price": {"currency": "HKD", "grandTotal": "5100"},
        },
        {
            "id": "3",
            "itineraries": [
                {
                    "segments": [
                        {
                            "departure": {"iataCode": "HKG", "at": "2027-04-03T11:00:00"},
                            "arrival": {"iataCode": "NRT", "at": "2027-04-03T16:00:00"},
                            "carrierCode": "CX",
                            "number": "500",
                        }
                    ]
                }
            ],
            "price": {"currency": "USD", "grandTotal": "600"},
        },
    ]
}


class FakeTransport:
    def __init__(self, responses: list[HttpResponse]) -> None:
        self.responses = list(responses)
        self.requests: list[dict[str, Any]] = []

    def request(self, method, url, headers, body, timeout) -> HttpResponse:
        self.requests.append(
            {
                "method": method,
                "url": url,
                "headers": headers,
                "body": body,
                "timeout": timeout,
            }
        )
        if not self.responses:
            raise AssertionError("unexpected request")
        return self.responses.pop(0)


def _response(status: int, payload: Any, headers: dict[str, str] | None = None) -> HttpResponse:
    return HttpResponse(
        status=status,
        headers=headers or {},
        body=json.dumps(payload).encode("utf-8"),
    )


class AmadeusClientTests(unittest.TestCase):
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
            target_price=None,
            currency="HKD",
            enabled=True,
        )

    def test_normalises_offers_and_marks_test_source(self) -> None:
        transport = FakeTransport(
            [_response(200, TOKEN_BODY), _response(200, OFFERS_BODY)]
        )
        sleeps: list[float] = []
        client = AmadeusClient(
            "id",
            "secret",
            environment="test",
            transport=transport,
            sleep=sleeps.append,
            min_interval_seconds=0,
        )
        offers = client.search(self.route)

        self.assertEqual(client.source, "amadeus_test")
        # The USD offer is dropped because the requested currency is HKD.
        self.assertEqual(len(offers), 2)
        self.assertEqual(offers[0]["price"], 5000.5)
        self.assertEqual(offers[1]["price"], 5100.0)
        self.assertEqual(offers[0]["currency"], "HKD")
        self.assertEqual(offers[0]["source"], None)
        self.assertEqual(len(offers[0]["itineraries"]), 2)
        self.assertEqual(offers[0]["itineraries"][0]["segments"][0]["flightNumber"], "CX520")
        self.assertIn("CX520:HKG-NRT:2027-04-03T09:00:00", offers[0]["flightId"])

        search_request = transport.requests[1]
        self.assertEqual(search_request["method"], "GET")
        self.assertIn("originLocationCode=HKG", search_request["url"])
        self.assertIn("destinationLocationCode=NRT", search_request["url"])
        self.assertIn("returnDate=2027-04-10", search_request["url"])
        self.assertIn("travelClass=ECONOMY", search_request["url"])
        self.assertIn("max=5", search_request["url"])
        self.assertEqual(search_request["headers"]["Authorization"], "Bearer test-token")
        self.assertEqual(sleeps, [])

    def test_retries_rate_limit_and_uses_retry_after(self) -> None:
        transport = FakeTransport(
            [
                _response(200, TOKEN_BODY),
                _response(429, {"errors": []}, {"retry-after": "2"}),
                _response(200, OFFERS_BODY),
            ]
        )
        sleeps: list[float] = []
        client = AmadeusClient(
            "id",
            "secret",
            transport=transport,
            sleep=sleeps.append,
            min_interval_seconds=0,
        )
        offers = client.search(self.route)
        self.assertEqual(len(offers), 2)
        self.assertEqual(sleeps, [2.0])

    def test_max_offers_limits_result(self) -> None:
        transport = FakeTransport(
            [_response(200, TOKEN_BODY), _response(200, OFFERS_BODY)]
        )
        client = AmadeusClient(
            "id",
            "secret",
            transport=transport,
            sleep=lambda _: None,
            min_interval_seconds=0,
            max_offers=1,
        )
        self.assertEqual(len(client.search(self.route)), 1)


if __name__ == "__main__":
    unittest.main()

