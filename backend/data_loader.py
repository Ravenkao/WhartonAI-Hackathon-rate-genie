import csv
import json
from datetime import datetime
from functools import lru_cache
from typing import Any

from backend.config import DESCRIPTION_CSV_PATH, QUESTION_SPEC_PATH, REVIEWS_CSV_PATH


JSONISH_LIST_PREFIXES = (
    "popular_amenities_list",
    "property_amenity_",
    "check_out_policy",
    "pet_policy",
    "children_and_extra_bed_policy",
    "check_in_instructions",
    "know_before_you_go",
)
DATE_FORMAT = "%m/%d/%y"


def _clean_value(value: str) -> Any:
    value = (value or "").strip()
    if not value:
        return ""
    if value.startswith("[") and value.endswith("]"):
        try:
            return json.loads(value)
        except json.JSONDecodeError:
            return value
    return value


@lru_cache(maxsize=1)
def load_properties() -> dict[str, dict[str, Any]]:
    with DESCRIPTION_CSV_PATH.open(newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))

    properties: dict[str, dict[str, Any]] = {}
    for row in rows:
        cleaned: dict[str, Any] = {}
        for key, value in row.items():
            cleaned[key] = _clean_value(value) if key.startswith(JSONISH_LIST_PREFIXES) or key in JSONISH_LIST_PREFIXES else _clean_value(value)
        properties[row["eg_property_id"]] = cleaned
    return properties


@lru_cache(maxsize=1)
def load_reviews() -> dict[str, list[dict[str, Any]]]:
    with REVIEWS_CSV_PATH.open(newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))

    grouped: dict[str, list[dict[str, Any]]] = {}
    for row in rows:
        rating_raw = row.get("rating", "")
        try:
            row["rating"] = json.loads(rating_raw) if rating_raw else {}
        except json.JSONDecodeError:
            row["rating"] = {}
        grouped.setdefault(row["eg_property_id"], []).append(row)

    for reviews in grouped.values():
        reviews.sort(key=lambda review: datetime.strptime(review["acquisition_date"], DATE_FORMAT))
    return grouped


@lru_cache(maxsize=1)
def load_question_spec() -> str:
    return QUESTION_SPEC_PATH.read_text(encoding="utf-8")


def get_property_context(property_id: str) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    properties = load_properties()
    reviews = load_reviews()
    if property_id not in properties:
        raise KeyError(f"Unknown property_id: {property_id}")
    return properties[property_id], reviews.get(property_id, [])
