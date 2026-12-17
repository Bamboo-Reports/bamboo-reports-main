"""Which text the importer treats as "no value" (importer/cleaning.py)."""

import math

import pytest

from importer.cleaning import normalize_change_value, normalize_text_value


@pytest.mark.parametrize("text", ["nan", "NaN", "None", "none", "NONE", "null", "NULL", "NaT", "nat", "", "  "])
def test_missing_markers_become_none(text):
    assert normalize_text_value(text, "prospect_last_name") is None
    assert normalize_change_value(text) is None


@pytest.mark.parametrize("text", ["Nan", "NAN", "Nana", "Nandini"])
def test_real_words_that_look_like_nan_are_kept(text):
    assert normalize_text_value(text, "prospect_last_name") == text
    assert normalize_change_value(text) == text


def test_surname_nan_survives_with_surrounding_spaces():
    assert normalize_text_value("  Nan ", "prospect_last_name") == "Nan"


def test_float_nan_is_still_missing():
    assert normalize_change_value(float("nan")) is None
    assert normalize_text_value(math.nan, "prospect_last_name") is None
