from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
from typing import Any


DATE_FORMAT = "%m/%d/%y"
MAX_REVIEW_AGE_DAYS = 365 * 3


TOPIC_CONFIG: dict[str, dict[str, Any]] = {
    "check_in": {
        "group": "policy",
        "fields": ["check_in_start_time", "check_in_end_time", "check_in_instructions"],
        "keywords": ["check-in", "check in", "arrival", "front desk", "late check", "after-hours"],
        "importance": 5.0,
        "decay_rate": 0.75,
        "answerability": 5.0,
        "question_hint": "Was check-in available when you arrived?",
    },
    "check_out": {
        "group": "policy",
        "fields": ["check_out_time", "check_out_policy"],
        "keywords": ["check-out", "check out", "late checkout", "late check-out", "departure"],
        "importance": 4.0,
        "decay_rate": 0.55,
        "answerability": 4.0,
        "question_hint": "Was checkout available when you needed it?",
    },
    "pets": {
        "group": "policy",
        "fields": ["pet_policy"],
        "keywords": ["pet", "pets", "dog", "dogs", "cat", "pet-friendly", "service animal"],
        "importance": 5.0,
        "decay_rate": 0.60,
        "answerability": 4.0,
        "question_hint": "Were pets allowed under the listed policy?",
    },
    "parking": {
        "group": "amenity",
        "fields": ["property_amenity_parking"],
        "keywords": ["parking", "parked", "garage", "valet", "car"],
        "importance": 5.0,
        "decay_rate": 0.70,
        "answerability": 5.0,
        "question_hint": "Was on-site parking available during your stay?",
    },
    "wifi": {
        "group": "amenity",
        "fields": ["property_amenity_internet"],
        "keywords": ["wifi", "wi-fi", "internet", "connection"],
        "importance": 5.0,
        "decay_rate": 0.85,
        "answerability": 5.0,
        "question_hint": "Was in-room Wi-Fi available during your stay?",
    },
    "breakfast": {
        "group": "amenity",
        "fields": ["property_amenity_food_and_drink"],
        "keywords": ["breakfast", "buffet", "coffee", "restaurant", "food"],
        "importance": 4.0,
        "decay_rate": 0.70,
        "answerability": 5.0,
        "question_hint": "Was breakfast available as listed?",
    },
    "accessibility": {
        "group": "amenity",
        "fields": ["property_amenity_accessibility"],
        "keywords": ["accessible", "accessibility", "wheelchair", "elevator", "stairs"],
        "importance": 4.0,
        "decay_rate": 0.45,
        "answerability": 3.0,
        "question_hint": "Did the listed accessibility features match what you saw?",
    },
    "children_extra_beds": {
        "group": "policy",
        "fields": ["children_and_extra_bed_policy", "property_amenity_family_friendly"],
        "keywords": ["crib", "kids", "children", "family", "extra bed", "rollaway"],
        "importance": 4.0,
        "decay_rate": 0.65,
        "answerability": 4.0,
        "question_hint": "Were cribs or extra beds available as listed?",
    },
    "pool_spa": {
        "group": "amenity",
        "fields": ["property_amenity_spa", "property_amenity_things_to_do"],
        "keywords": ["pool", "spa", "hot tub", "sauna"],
        "importance": 4.0,
        "decay_rate": 0.95,
        "answerability": 4.0,
        "question_hint": "Were the listed pool or spa facilities open?",
    },
    "front_desk_service": {
        "group": "service",
        "fields": ["property_amenity_guest_services", "check_in_instructions"],
        "keywords": ["staff", "front desk", "reception", "service", "helpful", "rude", "friendly"],
        "importance": 4.5,
        "decay_rate": 0.80,
        "answerability": 5.0,
        "question_hint": "How helpful was the front desk with questions or requests?",
    },
    "housekeeping_service": {
        "group": "service",
        "fields": ["property_amenity_guest_services"],
        "keywords": ["housekeeping", "cleaned", "towels", "maid", "bedsheets"],
        "importance": 4.5,
        "decay_rate": 0.85,
        "answerability": 5.0,
        "question_hint": "How satisfied were you with room cleaning and towel service?",
    },
    "laundry_dry_cleaning_service": {
        "group": "service",
        "fields": ["property_amenity_guest_services", "property_amenity_family_friendly"],
        "keywords": ["dry cleaning", "laundry"],
        "importance": 3.5,
        "decay_rate": 0.70,
        "answerability": 3.5,
        "question_hint": "How useful was laundry or dry cleaning support?",
    },
    "luggage_or_concierge_service": {
        "group": "service",
        "fields": ["property_amenity_guest_services"],
        "keywords": ["luggage", "concierge", "tour", "ticket", "porter", "bellhop"],
        "importance": 4.0,
        "decay_rate": 0.75,
        "answerability": 4.0,
        "question_hint": "How helpful was luggage, concierge, or local guidance support?",
    },
    "room_service": {
        "group": "service",
        "fields": ["property_amenity_food_and_drink"],
        "keywords": ["room service"],
        "importance": 4.0,
        "decay_rate": 0.80,
        "answerability": 4.0,
        "question_hint": "How satisfied were you with room service or dining support?",
    },
    "business_service": {
        "group": "service",
        "fields": ["property_amenity_business_services"],
        "keywords": ["business center", "meeting", "conference", "computer station", "workspace"],
        "importance": 3.5,
        "decay_rate": 0.70,
        "answerability": 3.0,
        "question_hint": "How useful were the business or meeting services?",
    },
}


@dataclass
class TopicScore:
    topic: str
    final_score: float
    reason: str
    layer_1_recency: float
    layer_2_decay_multiplier: float
    layer_3_renovation_multiplier: float
    missingness: float
    conflict: float
    answerability: float
    review_relevance: float
    evidence: dict[str, Any]


def _parse_review_date(value: str) -> date:
    return datetime.strptime(value, DATE_FORMAT).date()


def _to_text(value: Any) -> str:
    if isinstance(value, list):
        return " ".join(str(item) for item in value)
    return str(value or "")


def _recency_score(last_mention_date: date | None, latest_review_date: date | None) -> float:
    if last_mention_date is None or latest_review_date is None:
        return 5.0
    age_days = (latest_review_date - last_mention_date).days
    return min(5.0, round((age_days / MAX_REVIEW_AGE_DAYS) * 5, 2))


def _missingness_score(property_row: dict[str, Any], fields: list[str]) -> float:
    values = [property_row.get(field, "") for field in fields]
    missing = 0
    weak = 0
    for value in values:
        text = _to_text(value).strip().lower()
        if not text:
            missing += 1
        elif text in {"[]", "none", "null"} or len(text) < 12:
            weak += 1
    total = max(1, len(values))
    raw = (missing * 5 + weak * 3) / total
    return min(5.0, round(raw, 2))


def _metadata_mentions(property_row: dict[str, Any], fields: list[str], keywords: list[str]) -> bool:
    text = " ".join(_to_text(property_row.get(field, "")) for field in fields).lower()
    return any(keyword in text for keyword in keywords)


def _conflict_score(reviews: list[dict[str, Any]], keywords: list[str]) -> float:
    positive_markers = ("free", "easy", "available", "open", "included", "reliable", "allowed", "good", "great")
    negative_markers = (
        "closed",
        "difficult",
        "charged",
        "fee",
        "unavailable",
        "broken",
        "slow",
        "confusing",
        "issue",
        "problem",
        "dirty",
        "poor",
        "bad",
        "no ",
        "not ",
    )
    pos = 0
    neg = 0
    for review in reviews[-100:]:
        text = f"{review.get('review_title', '')} {review.get('review_text', '')}".lower()
        if not any(keyword in text for keyword in keywords):
            continue
        rating = review.get("rating", {})
        overall_rating = float(rating.get("overall", 0) or 0)
        has_positive_marker = any(marker in text for marker in positive_markers)
        has_negative_marker = any(marker in text for marker in negative_markers)
        if has_positive_marker or overall_rating >= 4.0:
            pos += 1
        if has_negative_marker or (0 < overall_rating <= 2.0):
            neg += 1
    if not pos and not neg:
        return 0.0
    total = pos + neg
    if not total:
        return 0.0
    balance = min(pos, neg) / max(pos, neg) if pos and neg else 0.0
    if pos and neg and total >= 4:
        return round(2.0 + 3.0 * balance, 2)
    return 1.0


def _review_relevance_score(current_review_text: str, keywords: list[str]) -> float:
    text = (current_review_text or "").lower()
    if not text:
        return 0.0
    hits = sum(1 for keyword in keywords if keyword in text)
    if hits >= 2:
        return 5.0
    if hits == 1:
        return 3.5
    return 0.0


def _last_mention_date(reviews: list[dict[str, Any]], keywords: list[str], renovation_date: date | None) -> tuple[date | None, float]:
    latest_match: date | None = None
    renovation_multiplier = 1.0
    for review in reviews:
        review_date = _parse_review_date(review["acquisition_date"])
        text = f"{review.get('review_title', '')} {review.get('review_text', '')}".lower()
        if not any(keyword in text for keyword in keywords):
            continue
        if latest_match is None or review_date > latest_match:
            latest_match = review_date
    if renovation_date and latest_match and latest_match < renovation_date:
        renovation_multiplier = 0.1
    return latest_match, renovation_multiplier


def score_topics(
    property_row: dict[str, Any],
    reviews: list[dict[str, Any]],
    current_review_text: str = "",
    renovation_date: date | None = None,
) -> list[TopicScore]:
    latest_review_date = None
    if reviews:
        latest_review_date = max(_parse_review_date(review["acquisition_date"]) for review in reviews)

    scores: list[TopicScore] = []
    for topic, config in TOPIC_CONFIG.items():
        fields = config["fields"]
        keywords = config["keywords"]
        if config["group"] == "service" and not _metadata_mentions(property_row, fields, keywords):
            continue

        last_mention_date, layer_3_multiplier = _last_mention_date(reviews, keywords, renovation_date)
        layer_1 = _recency_score(last_mention_date, latest_review_date)
        layer_2 = config["decay_rate"]
        recency_gap = min(5.0, round(layer_1 * layer_2 * layer_3_multiplier, 2))

        missingness = _missingness_score(property_row, fields)
        conflict = _conflict_score(reviews, keywords)
        answerability = config["answerability"]
        review_relevance = _review_relevance_score(current_review_text, keywords)

        final_score = (
            0.30 * config["importance"]
            + 0.25 * missingness
            + 0.20 * recency_gap
            + 0.10 * conflict
            + 0.10 * answerability
            + 0.05 * review_relevance
        )

        reason_parts = []
        if missingness >= 3:
            reason_parts.append("metadata coverage is weak")
        if recency_gap >= 3:
            reason_parts.append("recent confirmation is weak")
        if layer_3_multiplier < 1:
            reason_parts.append("older evidence is discounted by renovation")
        if conflict >= 3:
            reason_parts.append("reviews show mixed signals")
        if review_relevance >= 3:
            reason_parts.append("the traveler already touched on this topic")
        if not reason_parts:
            reason_parts.append("this is still a useful planning fact")

        scores.append(
            TopicScore(
                topic=topic,
                final_score=round(final_score, 3),
                reason=", ".join(reason_parts),
                layer_1_recency=layer_1,
                layer_2_decay_multiplier=layer_2,
                layer_3_renovation_multiplier=layer_3_multiplier,
                missingness=missingness,
                conflict=conflict,
                answerability=answerability,
                review_relevance=review_relevance,
                evidence={
                    "group": config["group"],
                    "fields": fields,
                    "keywords": keywords,
                    "last_mention_date": last_mention_date.isoformat() if last_mention_date else None,
                    "latest_review_date": latest_review_date.isoformat() if latest_review_date else None,
                    "question_hint": config["question_hint"],
                },
            )
        )

    scores.sort(key=lambda item: item.final_score, reverse=True)
    return scores
