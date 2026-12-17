from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from .store import write_json_if_changed


ROOT = Path(__file__).resolve().parent.parent
ANALYTICS_PATH = ROOT / "data" / "analytics.json"
API_ROOT = "https://api.github.com"


def _github_request(
    method: str,
    url: str,
    token: str,
    body: dict[str, Any] | None = None,
) -> Any:
    data = json.dumps(body).encode("utf-8") if body is not None else None
    request = Request(
        url,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json",
            "User-Agent": "flightly-collector",
        },
    )
    with urlopen(request, timeout=20) as response:
        payload = response.read().decode("utf-8")
        return json.loads(payload) if payload else None


def _app_url(repository: str, environment: dict[str, str]) -> str:
    configured = environment.get("FLIGHTLY_APP_URL", "").strip()
    if configured:
        return configured.rstrip("/") + "/"
    owner = repository.split("/", 1)[0]
    name = repository.split("/", 1)[1] if "/" in repository else ""
    return f"https://{owner}.github.io/{name}/"


def _issue_body(event: dict[str, Any], app_url: str, owner: str) -> str:
    price = f"{event['currency']} {float(event['price']):,.2f}"
    target = f"{event['currency']} {float(event['targetPrice']):,.2f}"
    source = str(event.get("source") or "fare API").replace("_", " ")
    return (
        f"@{owner}\n\n"
        f"**{event['origin']} → {event['destination']}** is now **{price}**, "
        f"below your target of **{target}**.\n\n"
        f"- Route: {event.get('label') or event['routeId']}\n"
        f"- Captured: {event['capturedAt']}\n"
        f"- Source: {source}\n\n"
        f"[Open the FLIGHTLY ledger]({app_url})\n\n"
        f"<!-- flightly-alert:{event['id']} -->\n"
    )


def notify() -> int:
    environment = os.environ
    token = environment.get("GITHUB_TOKEN", "")
    repository = environment.get("GITHUB_REPOSITORY", "")
    if not token or not repository:
        print("Notification skipped: GITHUB_TOKEN / GITHUB_REPOSITORY not set.")
        return 0
    if not ANALYTICS_PATH.exists():
        print("Notification skipped: data/analytics.json does not exist.")
        return 0

    try:
        analytics = json.loads(ANALYTICS_PATH.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(
            f"Notification failed: analytics.json is invalid: {exc}",
            file=sys.stderr,
        )
        return 1
    alerts = analytics.get("alerts")
    if not isinstance(alerts, dict):
        print("Notification skipped: analytics.json contains no alerts section.")
        return 0
    events = alerts.get("events")
    if not isinstance(events, list):
        return 0
    pending = [
        event
        for event in events
        if isinstance(event, dict)
        and not event.get("notifiedAt")
        and event.get("type") == "price_below_target"
    ]
    if not pending:
        print("No new price alerts to notify.")
        return 0

    owner = repository.split("/", 1)[0]
    app_url = _app_url(repository, environment)

    # Check recent issues first. This makes a retried workflow idempotent if it
    # created an issue but failed before saving notifiedAt.
    existing_markers: set[str] = set()
    try:
        issues_url = (
            f"{API_ROOT}/repos/{repository}/issues?"
            + urlencode({"state": "all", "per_page": "100"})
        )
        recent = _github_request("GET", issues_url, token)
        if isinstance(recent, list):
            for issue in recent:
                if not isinstance(issue, dict):
                    continue
                issue_body = issue.get("body")
                if not isinstance(issue_body, str):
                    continue
                for event in pending:
                    marker = f"<!-- flightly-alert:{event.get('id')} -->"
                    if marker in issue_body:
                        existing_markers.add(str(event.get("id")))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as exc:
        print(f"Could not list existing issues: {exc}", file=sys.stderr)
        return 1

    created = 0
    failed = 0
    for event in pending:
        if event.get("id") in existing_markers:
            event["notifiedAt"] = event.get("capturedAt")
            continue
        body = {
            "title": f"[FLIGHTLY] {event['origin']} → {event['destination']} below "
            f"{event['currency']} {float(event['targetPrice']):,.2f}",
            "body": _issue_body(event, app_url, owner),
        }
        try:
            _github_request(
                "POST", f"{API_ROOT}/repos/{repository}/issues", token, body
            )
            event["notifiedAt"] = event.get("capturedAt")
            created += 1
        except (HTTPError, URLError, TimeoutError) as exc:
            failed += 1
            print(
                f"Could not create notification for {event.get('id')}: {exc}",
                file=sys.stderr,
            )

    if created or existing_markers:
        write_json_if_changed(ANALYTICS_PATH, analytics)
    print(f"Notifications created: {created}; failed: {failed}")
    return 1 if failed else 0


def main() -> int:
    try:
        return notify()
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
