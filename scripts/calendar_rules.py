"""Season settings and normalisation rules shared by the importer and the validator.

This module only uses the standard library, so validating the dataset does not
require the PDF tooling.
"""

from __future__ import annotations

import re
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit

# To prepare a new season, change these values, add its official PDF to
# `sources/` and its JSON to `data/`, and update `SEASON` in `web/js/config.js`.
SEASON = 2027
EXPECTED_EVENTS = 159

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / f"brevets_{SEASON}.json"
SOURCE_PDF = Path("sources") / f"calendario_brevets_{SEASON}_oficial.pdf"

PROVINCE_ALIASES = {
    "a coruna": "A Coruña",
    "alacant": "Alicante",
    "alicante": "Alicante",
    "barcelon": "Barcelona",
    "cordoba": "Córdoba",
    "huesca": "Huesca",
    "jaen": "Jaén",
    "leon": "León",
    "lleida": "Lleida",
    "lugo": "Lugo",
    "madrid": "Madrid",
    "murcia": "Murcia",
    "navarra": "Navarra",
    "ourense": "Ourense",
    "palma": "Illes Balears",
    "salamanca": "Salamanca",
    "sevilla": "Sevilla",
    "tarragon": "Tarragona",
    "toledo": "Toledo",
    "valencia": "Valencia",
    "zaragoza": "Zaragoza",
}

COMMUNITY_BY_PROVINCE = {
    "A Coruña": "Galicia",
    "Alicante": "Comunitat Valenciana",
    "Barcelona": "Catalunya",
    "Córdoba": "Andalucía",
    "Huesca": "Aragón",
    "Illes Balears": "Illes Balears",
    "Jaén": "Andalucía",
    "León": "Castilla y León",
    "Lleida": "Catalunya",
    "Lugo": "Galicia",
    "Madrid": "Comunidad de Madrid",
    "Murcia": "Región de Murcia",
    "Navarra": "Comunidad Foral de Navarra",
    "Ourense": "Galicia",
    "Salamanca": "Castilla y León",
    "Sevilla": "Andalucía",
    "Tarragona": "Catalunya",
    "Toledo": "Castilla-La Mancha",
    "Valencia": "Comunitat Valenciana",
    "Zaragoza": "Aragón",
}

EMAIL_CORRECTIONS = {
    # The official calendar omits the public domain suffix for this address.
    "info@mallorcaultracycling": "info@mallorcaultracycling.com",
}

EMAIL_PATTERN = re.compile(r"[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}")


def normalized(value: str) -> str:
    value = unicodedata.normalize("NFKD", value or "")
    return "".join(char for char in value if not unicodedata.combining(char)).casefold().strip()


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", normalized(value)).strip("-")


def canonical_email(raw_value: str) -> str | None:
    email = re.sub(r"\s+", "", raw_value or "").lower()
    email = EMAIL_CORRECTIONS.get(email, email)
    return email if EMAIL_PATTERN.fullmatch(email) else None


def canonical_url(raw_value: str) -> str | None:
    value = (raw_value or "").strip()
    try:
        parsed = urlsplit(value)
    except ValueError:
        return None
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        return None
    if parsed.username or parsed.password:
        return None
    return value


def canonical_province(raw_value: str) -> str | None:
    value = normalized(raw_value)
    for prefix, province in PROVINCE_ALIASES.items():
        if value.startswith(prefix):
            return province
    return None
