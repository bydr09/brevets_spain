import copy
import json

import pytest
from calendar_rules import DATA_PATH, EXPECTED_EVENTS
from validate_data import validate_events, validate_web


@pytest.fixture(scope="module")
def dataset():
    return json.loads(DATA_PATH.read_text(encoding="utf-8"))


@pytest.fixture
def events(dataset):
    return copy.deepcopy(dataset)


def test_canonical_dataset_is_valid(dataset):
    assert len(dataset) == EXPECTED_EVENTS
    assert validate_events(dataset) == []


def test_web_matches_season_and_keeps_csp():
    assert validate_web() == []


def test_detects_wrong_count(events):
    assert any("expected" in error for error in validate_events(events[:-1]))


def test_detects_duplicated_id(events):
    events[1]["id"] = events[0]["id"]
    assert any("duplicated ids" in error for error in validate_events(events))


def test_detects_unsorted_events(events):
    events[0], events[-1] = events[-1], events[0]
    assert any("chronological" in error for error in validate_events(events))


def test_detects_missing_province(events):
    events[0]["province"] = None
    assert any("'province'" in error for error in validate_events(events))


def test_detects_inconsistent_community(events):
    events[0]["autonomous_community"] = "Atlántida"
    assert any("belongs to" in error for error in validate_events(events))


def test_detects_unsafe_url(events):
    events[0]["event_url"] = "javascript:alert(1)"
    assert any("'event_url'" in error for error in validate_events(events))


def test_detects_date_outside_season(events):
    events[-1]["date"] = "2031-01-01"
    assert any("outside season" in error for error in validate_events(events))


def test_detects_unknown_field(events):
    events[0]["surprise"] = 1
    assert any("unknown fields" in error for error in validate_events(events))
