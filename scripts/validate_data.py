"""Validate the canonical calendar dataset and the invariants the web relies on.

Usage (from the repository root):

    uv run python scripts/validate_data.py [path/to/brevets_SEASON.json]

Exits with status 1 and lists every problem found when the data is not valid.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

from calendar_rules import (
    COMMUNITY_BY_PROVINCE,
    DATA_PATH,
    EMAIL_PATTERN,
    EXPECTED_EVENTS,
    ROOT,
    SEASON,
    canonical_url,
)

REQUIRED_FIELDS: dict[str, type | tuple[type, ...]] = {
    "id": str,
    "name": str,
    "date": str,
    "timezone": str,
    "distance_km": int,
    "distance_label": str,
    "start_locality": str,
    "province": str,
    "autonomous_community": str,
    "organizer": str,
    "acp_code": str,
    "is_600_plus_8000m": bool,
    "verification_status": str,
    "source_type": str,
    "source_document": str,
    "source_page": int,
    "source_checked_at": str,
}
OPTIONAL_FIELDS: dict[str, type | tuple[type, ...]] = {
    "start_time": (str, type(None)),
    "ride_organizer": (str, type(None)),
    "organizer_email": (str, type(None)),
    "elevation_m": (int, type(None)),
    "organizer_url": str,
    "event_url": str,
    "detail_source_url": str,
}
URL_FIELDS = ("organizer_url", "event_url", "detail_source_url")
HTML_PAGES = ("index.html", "reglamento.html", "privacidad.html")
WEB_CONFIG = ROOT / "web" / "js" / "config.js"


def sort_key(event: dict) -> tuple:
    # Same order the importer writes.
    return (event["date"], event["distance_km"], event["organizer"])


def validate_event(index: int, event: object) -> list[str]:
    if not isinstance(event, dict):
        return [f"event #{index}: is not an object"]

    label = f"event #{index} ({event.get('id', 'no id')})"
    errors: list[str] = []

    for field, expected in REQUIRED_FIELDS.items():
        value = event.get(field)
        # bool is a subclass of int: reject it where a number is expected.
        if not isinstance(value, expected) or (expected is int and isinstance(value, bool)):
            errors.append(f"{label}: '{field}' is missing or has the wrong type")
        elif isinstance(value, str) and not value.strip():
            errors.append(f"{label}: '{field}' is empty")
    for field, expected in OPTIONAL_FIELDS.items():
        if field in event and not isinstance(event[field], expected):
            errors.append(f"{label}: '{field}' has the wrong type")
    unknown = set(event) - set(REQUIRED_FIELDS) - set(OPTIONAL_FIELDS)
    if unknown:
        errors.append(f"{label}: unknown fields {sorted(unknown)}")
    if errors:
        return errors

    try:
        event_date = date.fromisoformat(event["date"])
    except ValueError:
        errors.append(f"{label}: invalid date {event['date']!r}")
    else:
        if event_date.year != SEASON:
            errors.append(f"{label}: date {event['date']} is outside season {SEASON}")

    if not event["id"].startswith(f"{SEASON}-"):
        errors.append(f"{label}: id must start with '{SEASON}-'")
    if event["distance_km"] <= 0:
        errors.append(f"{label}: distance_km must be positive")
    if event.get("start_time") and not re.fullmatch(r"\d{2}:\d{2}", event["start_time"]):
        errors.append(f"{label}: start_time must be HH:MM")

    expected_community = COMMUNITY_BY_PROVINCE.get(event["province"])
    if expected_community is None:
        errors.append(f"{label}: unknown province {event['province']!r}")
    elif event["autonomous_community"] != expected_community:
        errors.append(
            f"{label}: province {event['province']!r} belongs to {expected_community!r},"
            f" not {event['autonomous_community']!r}"
        )

    email = event.get("organizer_email")
    if email and not EMAIL_PATTERN.fullmatch(email):
        errors.append(f"{label}: invalid organizer_email {email!r}")
    for field in URL_FIELDS:
        if field in event and canonical_url(event[field]) != event[field]:
            errors.append(f"{label}: '{field}' must be an HTTP(S) URL without credentials")

    if not (ROOT / event["source_document"]).is_file():
        errors.append(f"{label}: source_document {event['source_document']!r} does not exist")
    return errors


def validate_events(events: object) -> list[str]:
    if not isinstance(events, list):
        return ["the dataset must be a JSON array"]

    errors: list[str] = []
    if len(events) != EXPECTED_EVENTS:
        errors.append(f"expected {EXPECTED_EVENTS} events, found {len(events)}")
    for index, event in enumerate(events):
        errors.extend(validate_event(index, event))
    if errors:
        return errors

    ids = [event["id"] for event in events]
    duplicates = sorted({event_id for event_id in ids if ids.count(event_id) > 1})
    if duplicates:
        errors.append(f"duplicated ids: {duplicates}")
    if events != sorted(events, key=sort_key):
        errors.append("events are not in chronological order (date, distance, organizer)")
    return errors


def validate_web() -> list[str]:
    errors: list[str] = []
    match = re.search(r"export const SEASON = (\d{4});", WEB_CONFIG.read_text(encoding="utf-8"))
    if not match or int(match.group(1)) != SEASON:
        errors.append(f"{WEB_CONFIG.relative_to(ROOT)}: SEASON must be {SEASON}")
    for page in HTML_PAGES:
        html = (ROOT / "web" / page).read_text(encoding="utf-8")
        if 'http-equiv="Content-Security-Policy"' not in html or "default-src 'self'" not in html:
            errors.append(f"web/{page}: missing Content Security Policy")
        if '<meta name="referrer" content="no-referrer"' not in html:
            errors.append(f"web/{page}: missing no-referrer policy")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("path", type=Path, nargs="?", default=DATA_PATH)
    args = parser.parse_args()

    try:
        events = json.loads(args.path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        print(f"Cannot read {args.path}: {error}", file=sys.stderr)
        return 1

    errors = validate_events(events) + validate_web()
    if errors:
        print(f"{len(errors)} problem(s) found:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1

    clubs = len({event["organizer"] for event in events})
    print(f"OK: {len(events)} events from {clubs} clubs in season {SEASON}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
