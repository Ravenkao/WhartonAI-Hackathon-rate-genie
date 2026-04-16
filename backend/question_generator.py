import json
import os
from typing import Any

from openai import OpenAI

from backend.data_loader import load_question_spec


def _build_user_payload(
    property_id: str,
    property_row: dict[str, Any],
    top_gaps: list[dict[str, Any]],
    current_review_text: str,
    current_review_title: str,
    recent_reviews: list[dict[str, Any]],
) -> str:
    compact_reviews = [
        {
            "acquisition_date": review.get("acquisition_date"),
            "review_title": review.get("review_title"),
            "review_text": review.get("review_text"),
        }
        for review in recent_reviews[-10:]
    ]
    payload = {
        "property_id": property_id,
        "current_review_text": current_review_text,
        "current_review_title": current_review_title,
        "property_context": property_row,
        "top_gaps": top_gaps,
        "recent_reviews": compact_reviews,
    }
    return json.dumps(payload, ensure_ascii=True)


def _fallback_questions(top_gaps: list[dict[str, Any]]) -> list[dict[str, Any]]:
    questions = []
    for index, gap in enumerate(top_gaps[:2], start=1):
        questions.append(
            {
                "rank": index,
                "topic": gap["topic"],
                "score": gap["score"],
                "reason": gap["reason"],
                "question": gap["evidence"]["question_hint"],
                "answer_type": "short_text",
                "expected_update_fields": gap["evidence"]["fields"],
            }
        )
    return questions


def generate_questions(
    property_id: str,
    property_row: dict[str, Any],
    top_gaps: list[dict[str, Any]],
    current_review_text: str,
    current_review_title: str,
    recent_reviews: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return _fallback_questions(top_gaps)

    client = OpenAI(api_key=api_key)
    prompt_spec = load_question_spec()
    user_payload = _build_user_payload(
        property_id=property_id,
        property_row=property_row,
        top_gaps=top_gaps,
        current_review_text=current_review_text,
        current_review_title=current_review_title,
        recent_reviews=recent_reviews,
    )
    response = client.responses.create(
        model=os.getenv("OPENAI_MODEL", "gpt-5-mini"),
        input=[
            {"role": "system", "content": prompt_spec},
            {
                "role": "user",
                "content": (
                    "Use the provided property context and ranked gaps. "
                    "Return JSON only, with 1-2 questions that focus on the highest-value gaps.\n"
                    f"{user_payload}"
                ),
            },
        ],
    )

    output_text = response.output_text.strip()
    try:
        payload = json.loads(output_text)
        return payload.get("questions", _fallback_questions(top_gaps))
    except json.JSONDecodeError:
        return _fallback_questions(top_gaps)
