#!/usr/bin/env python3
"""Rebuild the local map data used by the AERIAL atlas.

Outputs:
  src/data/airports.json
  src/data/world-countries-110m.json

Sources:
  - OurAirports public-domain airport data
    https://davidmegginson.github.io/ourairports-data/airports.csv
  - Natural Earth 110m country boundaries, distributed through world-atlas
    https://unpkg.com/world-atlas@3/countries-110m.json

Both files are committed so the browser build never depends on a map API or a
network request. Pass --csv / --world to build from already-downloaded files.
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AIRPORTS_CSV_URL = "https://davidmegginson.github.io/ourairports-data/airports.csv"
WORLD_URL = "https://unpkg.com/world-atlas@3/countries-110m.json"
IATA_RE = re.compile(r"^[A-Z]{3}$")


def read_text(source: str) -> str:
    if source.startswith(("http://", "https://")):
        request = urllib.request.Request(
            source,
            headers={"User-Agent": "flightly-map-data-builder/1.0"},
        )
        with urllib.request.urlopen(request, timeout=120) as response:
            return response.read().decode("utf-8")
    return Path(source).read_text(encoding="utf-8")


def valid_coordinates(row: dict[str, str]) -> tuple[float, float] | None:
    try:
        latitude = float(row["latitude_deg"])
        longitude = float(row["longitude_deg"])
    except (KeyError, TypeError, ValueError):
        return None
    if not (math.isfinite(latitude) and math.isfinite(longitude)):
        return None
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        return None
    if abs(latitude) < 0.0001 and abs(longitude) < 0.0001:
        return None
    return latitude, longitude


def build_airports(csv_text: str) -> list[dict[str, object]]:
    rows = list(csv.DictReader(csv_text.splitlines()))
    by_code: dict[str, tuple[tuple[int, int, int, int], dict[str, str], tuple[float, float]]] = {}
    valid = 0
    for row in rows:
        code = (row.get("iata_code") or "").strip()
        if not IATA_RE.match(code) or row.get("type") == "closed":
            continue
        coordinates = valid_coordinates(row)
        if not coordinates:
            continue
        valid += 1
        score = (
            1 if row.get("scheduled_service") == "yes" else 0,
            1 if row.get("type") == "large_airport" else 0,
            1 if row.get("type") == "medium_airport" else 0,
            1 if row.get("municipality") else 0,
        )
        current = by_code.get(code)
        if current is None or score > current[0]:
            by_code[code] = (score, row, coordinates)

    catalog: list[dict[str, object]] = []
    for code in sorted(by_code):
        _, row, (latitude, longitude) = by_code[code]
        city = (row.get("municipality") or "").strip()
        name = (row.get("name") or "").strip()
        if not city:
            city = (
                name.replace(" Airport", "")
                .replace(" International", "")
                .strip()
                or code
            )
        catalog.append(
            {
                "iata": code,
                "city": city,
                "name": name or city,
                "country": (row.get("iso_country") or "").strip(),
                "lat": round(latitude, 5),
                "lon": round(longitude, 5),
                "type": (row.get("type") or "").replace("_airport", ""),
                "scheduled": row.get("scheduled_service") == "yes",
            }
        )
    print(
        f"airports: {valid} usable rows, {len(catalog)} unique IATA codes "
        f"({sum(1 for item in catalog if item['scheduled'])} scheduled)"
    )
    print("types:", dict(Counter(item["type"] for item in catalog)))
    return catalog


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", default=AIRPORTS_CSV_URL, help="OurAirports CSV URL or path")
    parser.add_argument("--world", default=WORLD_URL, help="Natural Earth TopoJSON URL or path")
    args = parser.parse_args()

    airports = build_airports(read_text(args.csv))
    world = read_text(args.world)

    data_dir = ROOT / "src" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    airports_path = data_dir / "airports.json"
    world_path = data_dir / "world-countries-110m.json"
    airports_path.write_text(
        json.dumps(airports, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    world_path.write_text(world, encoding="utf-8")
    print(f"wrote {airports_path.relative_to(ROOT)} ({airports_path.stat().st_size:,} bytes)")
    print(f"wrote {world_path.relative_to(ROOT)} ({world_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
