import pytest
from calendar_rules import (
    COMMUNITY_BY_PROVINCE,
    PROVINCE_ALIASES,
    canonical_email,
    canonical_province,
    canonical_url,
    normalized,
    slug,
)


def test_normalized_strips_accents_and_case():
    assert normalized("  Peña CICLISTA Jaén ") == "pena ciclista jaen"


def test_slug():
    assert slug("Sant Sadurní d'Anoia") == "sant-sadurni-d-anoia"


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("Info@Club.ES", "info@club.es"),
        ("info @ club .es", "info@club.es"),
        ("info@mallorcaultracycling", "info@mallorcaultracycling.com"),
        ("not-an-email", None),
        ("", None),
    ],
)
def test_canonical_email(raw, expected):
    assert canonical_email(raw) == expected


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("https://club.es/brevets", "https://club.es/brevets"),
        ("  http://club.es  ", "http://club.es"),
        ("javascript:alert(1)", None),
        ("mailto:info@club.es", None),
        ("https://user:secret@club.es", None),
        ("https://", None),
        ("", None),
    ],
)
def test_canonical_url(raw, expected):
    assert canonical_url(raw) == expected


@pytest.mark.parametrize(
    ("raw", "expected"),
    [("A CORUÑA", "A Coruña"), ("Alacant/Alicante", "Alicante"), ("Barcelona", "Barcelona"), ("Desconocida", None)],
)
def test_canonical_province(raw, expected):
    assert canonical_province(raw) == expected


def test_every_province_has_a_community():
    assert set(PROVINCE_ALIASES.values()) <= set(COMMUNITY_BY_PROVINCE)
