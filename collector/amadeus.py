from __future__ import annotations

import json
import time
from dataclasses import dataclass
from typing import Any, Callable, Protocol
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from .config import Route


class AmadeusError(RuntimeError):
    """A recoverable or terminal problem while querying Amadeus."""


@dataclass(frozen=True)
class HttpResponse:
    status: int
    headers: dict[str, str]
    body: bytes


class Transport(Protocol):
    def request(
        self,
        method: str,
        url: str,
        headers: dict[str, str],
        body: bytes | None,
        timeout: float,
    ) -> HttpResponse: ...


class UrllibTransport:
    def request(
        self,
        method: str,
        url: str,
        headers: dict[str, str],
        body: bytes | None,
        timeout: float,
    ) -> HttpResponse:
        request = Request(url, data=body, headers=headers, method=method)
        try:
            with urlopen(request, timeout=timeout) as response:
                return HttpResponse(
                    status=response.status,
                    headers={key.lower(): value for key, value in response.headers.items()},
                    body=response.read(),
                )
        except HTTPError as exc:
            return HttpResponse(
                status=exc.code,
                headers={key.lower(): value for key, value in exc.headers.items()},
                body=exc.read(),
            )
        except URLError as exc:
            raise AmadeusError(f"network error: {exc.reason}") from exc
        except TimeoutError as exc:
            raise AmadeusError("network timeout") from exc


class AmadeusClient:
    """Minimal Flight Offers Search v2 client.

    No API key ever leaves the process that holds it. The source field is
    deliberately different for Amadeus' test and production environments so
    sandbox results are never presented as live retail fares.
    """

    SOURCE_BY_ENV = {
        "test": "amadeus_test",
        "production": "amadeus_production",
    }

    def __init__(
        self,
        client_id: str,
        client_secret: str,
        *,
        environment: str = "test",
        transport: Transport | None = None,
        sleep: Callable[[float], None] = time.sleep,
        timeout: float = 20.0,
        max_attempts: int = 3,
        min_interval_seconds: float = 0.25,
        max_offers: int = 5,
    ) -> None:
        if environment not in self.SOURCE_BY_ENV:
            raise AmadeusError("AMADEUS_ENV must be 'test' or 'production'")
        if not client_id or not client_secret:
            raise AmadeusError("AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET are required")
        self.client_id = client_id
        self.client_secret = client_secret
        self.environment = environment
        self.source = self.SOURCE_BY_ENV[environment]
        self.base_url = (
            "https://api.amadeus.com"
            if environment == "production"
            else "https://test.api.amadeus.com"
        )
        self.transport = transport or UrllibTransport()
        self.sleep = sleep
        self.timeout = timeout
        self.max_attempts = max(1, max_attempts)
        self.min_interval_seconds = max(0.0, min_interval_seconds)
        self.max_offers = max(1, max_offers)
        self._token: str | None = None
        self._token_expires_at = 0.0
        self._last_request_at = 0.0

    def search(self, route: Route) -> list[dict[str, Any]]:
        """Return normalised, de-duplicated offers, cheapest first."""
        params = {
            "originLocationCode": route.origin,
            "destinationLocationCode": route.destination,
            "departureDate": route.departure_date.isoformat(),
            "adults": str(route.passengers),
            "currencyCode": route.currency,
            "travelClass": route.cabin,
            "max": str(self.max_offers),
        }
        if route.return_date is not None:
            params["returnDate"] = route.return_date.isoformat()

        url = f"{self.base_url}/v2/shopping/flight-offers?{urlencode(params)}"
        payload, status = self._authorised_json("GET", url)
        if status != 200:
            raise AmadeusError(f"flight offers returned HTTP {status}: {_error_text(payload)}")
        if not isinstance(payload, dict):
            raise AmadeusError("flight offers response was not a JSON object")

        raw_offers = payload.get("data", [])
        if not isinstance(raw_offers, list):
            raise AmadeusError("flight offers response contained invalid data")

        offers: dict[str, dict[str, Any]] = {}
        for raw_offer in raw_offers:
            offer = self._normalise_offer(raw_offer, route.currency)
            if offer is None:
                continue
            existing = offers.get(offer["flightId"])
            if existing is None or offer["price"] < existing["price"]:
                offers[offer["flightId"]] = offer

        ordered = sorted(offers.values(), key=lambda item: (item["price"], item["flightId"]))
        return ordered[: self.max_offers]

    def _authorised_json(
        self, method: str, url: str
    ) -> tuple[Any, int]:
        for attempt in range(2):
            token = self._get_token()
            response = self._request_with_retries(
                method,
                url,
                {
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.amadeus+json",
                },
                None,
            )
            if response.status == 401 and attempt == 0:
                self._token = None
                self._token_expires_at = 0.0
                continue
            try:
                payload = json.loads(response.body.decode("utf-8"))
            except (json.JSONDecodeError, UnicodeDecodeError) as exc:
                raise AmadeusError(
                    f"non-JSON response from Amadeus (HTTP {response.status})"
                ) from exc
            return payload, response.status
        raise AmadeusError("Amadeus rejected the access token")

    def _get_token(self) -> str:
        now = time.monotonic()
        if self._token and now < self._token_expires_at - 60:
            return self._token

        body = urlencode(
            {
                "grant_type": "client_credentials",
                "client_id": self.client_id,
                "client_secret": self.client_secret,
            }
        ).encode("utf-8")
        response = self._request_with_retries(
            "POST",
            f"{self.base_url}/v2/security/oauth2/token",
            {
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "application/json",
            },
            body,
        )
        try:
            payload = json.loads(response.body.decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            raise AmadeusError(
                f"token endpoint returned non-JSON (HTTP {response.status})"
            ) from exc
        if response.status != 200 or not isinstance(payload, dict):
            raise AmadeusError(f"token request failed: {_error_text(payload)}")
        token = payload.get("access_token")
        if not isinstance(token, str) or not token:
            raise AmadeusError("token response did not include access_token")
        try:
            expires_in = int(payload.get("expires_in", 0))
        except (TypeError, ValueError):
            expires_in = 0
        self._token = token
        self._token_expires_at = time.monotonic() + max(expires_in, 60)
        return token

    def _request_with_retries(
        self,
        method: str,
        url: str,
        headers: dict[str, str],
        body: bytes | None,
    ) -> HttpResponse:
        last_error: AmadeusError | None = None
        for attempt in range(self.max_attempts):
            self._throttle()
            try:
                response = self.transport.request(
                    method, url, headers, body, self.timeout
                )
            except AmadeusError as exc:
                last_error = exc
                if attempt + 1 == self.max_attempts:
                    raise
                self.sleep(2**attempt)
                continue

            if response.status == 429 or 500 <= response.status < 600:
                last_error = AmadeusError(
                    f"Amadeus rate limit/server error (HTTP {response.status})"
                )
                if attempt + 1 == self.max_attempts:
                    break
                retry_after = _retry_after_seconds(response.headers)
                self.sleep(retry_after if retry_after is not None else 2**attempt)
                continue
            return response
        if last_error is not None:
            raise last_error
        raise AmadeusError("request failed without a response")

    def _throttle(self) -> None:
        if self.min_interval_seconds <= 0:
            return
        now = time.monotonic()
        wait = self.min_interval_seconds - (now - self._last_request_at)
        if wait > 0:
            self.sleep(wait)
        self._last_request_at = time.monotonic()

    @staticmethod
    def _normalise_offer(
        raw: Any, requested_currency: str
    ) -> dict[str, Any] | None:
        if not isinstance(raw, dict):
            return None
        price_block = raw.get("price")
        if not isinstance(price_block, dict):
            return None
        raw_price = price_block.get("grandTotal", price_block.get("total"))
        if isinstance(raw_price, bool):
            return None
        try:
            price = round(float(raw_price), 2)
        except (TypeError, ValueError):
            return None
        currency = price_block.get("currency")
        if price <= 0 or currency != requested_currency:
            return None

        raw_itineraries = raw.get("itineraries")
        if not isinstance(raw_itineraries, list) or not raw_itineraries:
            return None

        itineraries: list[dict[str, Any]] = []
        flight_id_parts: list[str] = []
        for raw_itinerary in raw_itineraries:
            if not isinstance(raw_itinerary, dict):
                return None
            raw_segments = raw_itinerary.get("segments")
            if not isinstance(raw_segments, list) or not raw_segments:
                return None
            segments: list[dict[str, Any]] = []
            for raw_segment in raw_segments:
                if not isinstance(raw_segment, dict):
                    return None
                departure = raw_segment.get("departure")
                arrival = raw_segment.get("arrival")
                if not isinstance(departure, dict) or not isinstance(arrival, dict):
                    return None
                carrier = raw_segment.get("carrierCode")
                number = raw_segment.get("number")
                departure_at = departure.get("at")
                origin = departure.get("iataCode")
                destination = arrival.get("iataCode")
                arrival_at = arrival.get("at")
                if not all(
                    isinstance(value, str)
                    for value in (
                        carrier,
                        number,
                        departure_at,
                        arrival_at,
                        origin,
                        destination,
                    )
                ):
                    return None
                aircraft = raw_segment.get("aircraft")
                aircraft_code = (
                    aircraft.get("code") if isinstance(aircraft, dict) else None
                )
                segments.append(
                    {
                        "carrierCode": carrier,
                        "number": number,
                        "flightNumber": f"{carrier}{number}",
                        "origin": origin,
                        "destination": destination,
                        "departureAt": departure_at,
                        "arrivalAt": arrival_at,
                        "aircraft": aircraft_code,
                        "duration": raw_segment.get("duration"),
                    }
                )
                flight_id_parts.append(
                    f"{carrier}{number}:{origin}-{destination}:{departure_at}"
                )
            itineraries.append(
                {
                    "duration": raw_itinerary.get("duration"),
                    "segments": segments,
                }
            )

        if not flight_id_parts:
            return None

        validating = raw.get("validatingAirlineCodes", [])
        if not isinstance(validating, list):
            validating = []
        seats = raw.get("numberOfBookableSeats")
        return {
            "flightId": "|".join(flight_id_parts),
            "price": price,
            "currency": currency,
            "source": None,  # filled by the caller, which knows the environment
            "validatingAirlines": [code for code in validating if isinstance(code, str)],
            "lastTicketingDate": raw.get("lastTicketingDate"),
            "seatsRemaining": seats if isinstance(seats, int) else None,
            "itineraries": itineraries,
        }


def _retry_after_seconds(headers: dict[str, str]) -> float | None:
    value = headers.get("retry-after")
    if value is None:
        return None
    try:
        return max(0.0, min(float(value), 60.0))
    except ValueError:
        return None


def _error_text(payload: Any) -> str:
    if isinstance(payload, dict):
        errors = payload.get("errors")
        if isinstance(errors, list) and errors:
            first = errors[0]
            if isinstance(first, dict):
                detail = first.get("detail") or first.get("title")
                if isinstance(detail, str) and detail:
                    return detail
    return "unexpected response"

