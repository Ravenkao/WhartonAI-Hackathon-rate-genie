import json
import os
import re
from typing import Any

from openai import OpenAI

from backend.data_loader import load_question_spec


def _question_type_for_gap(gap: dict[str, Any]) -> str:
    return "scale" if gap.get("evidence", {}).get("group") == "service" else "yes_no"


def _clean_question_text(question: str, question_type: str) -> str:
    question = re.sub(r"\s+", " ", question).strip()
    question = re.sub(r"\s*\([^)]*(?:1\s*[-–]\s*5|one\s+to\s+five|poor|excellent)[^)]*\)", "", question, flags=re.IGNORECASE)
    question = re.sub(r"\b(?:on\s+a\s+)?(?:1\s*[-–]\s*5|one\s+to\s+five)\s+scale,?\s*", "", question, flags=re.IGNORECASE)
    question = re.sub(r"\bfrom\s+1\s*(?:to|-|–)\s*5,?\s*", "", question, flags=re.IGNORECASE)
    if re.search(r"listed check-?in (?:window|time).*match", question, flags=re.IGNORECASE):
        question = "Was check-in available when you arrived?"
    if re.search(r"match your arrival", question, flags=re.IGNORECASE):
        question = "Was check-in available when you arrived?"
    if re.search(r"listed check-?out (?:window|time).*match", question, flags=re.IGNORECASE):
        question = "Was checkout available when you needed it?"
    if re.search(r"match your stay", question, flags=re.IGNORECASE):
        question = "Was checkout available when you needed it?"
    question = question.strip()
    if question_type == "scale":
        question = question.replace("how often did housekeeping clean your room", "how satisfied were you with housekeeping")
        question = question.replace("How often did housekeeping clean your room", "How satisfied were you with housekeeping")
        if re.search(r"\brate\b.*housekeeping", question, flags=re.IGNORECASE):
            question = "How satisfied were you with room cleaning and towel service?"
        elif re.search(r"\brate\b.*front desk", question, flags=re.IGNORECASE):
            question = "How helpful was the front desk with questions or requests?"
        question = re.sub(r"\brate\s+", "", question, flags=re.IGNORECASE)
    question = re.sub(r"\s+([?.!])", r"\1", question)
    question = re.sub(r"\s{2,}", " ", question).strip()
    if question and question[-1] not in "?!.":
        question += "?"
    return question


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
                "id": f"q{index}",
                "type": _question_type_for_gap(gap),
                "question": _clean_question_text(
                    gap["evidence"]["question_hint"],
                    _question_type_for_gap(gap),
                ),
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
                    "Use the provided ranked gaps exactly. Ask one question for top_gaps[0] "
                    "and one question for top_gaps[1]. Do not substitute different topics. "
                    "Return JSON only with this exact shape: "
                    '{"questions":[{"id":"q1","type":"yes_no","question":"..."},{"id":"q2","type":"scale","question":"..."}]}. '
                    "Questions must be short, concrete, and specific to each selected topic. "
                    "Avoid open-ended phrasing like 'how was', 'what did', 'can you describe', or 'tell us'. "
                    "For yes_no questions, ask single-intent confirmation questions only. "
                    "For scale questions, ask about quality, helpfulness, satisfaction, or usefulness of a specific service. "
                    "Do not combine availability with price, fees, quality, or detailed policy in the same yes_no question. "
                    "Prefer questions that validate listing accuracy or amenity availability over general experience quality. "
                    "For service topics, avoid bland wording; tie the question to the concrete service category. "
                    "Never mention '1-5', 'one to five', 'scale', or parenthetical rating labels. "
                    "For service topics, ask about satisfaction/helpfulness/quality, not frequency. "
                    "Do not begin service questions with 'Rate'. "
                    "Do not ask travelers to compare against a listed check-in/check-out window. "
                    "Avoid phrases like 'listed check-in window', 'match your arrival', or 'match your stay'. "
                    "For check-in, prefer 'Was check-in available when you arrived?'. "
                    "For check-out, prefer 'Was checkout available when you needed it?'. "
                    "Avoid the phrase 'actually able to check in'.\n"
                    f"{user_payload}"
                ),
            },
        ],
    )

    output_text = response.output_text.strip()
    try:
        payload = json.loads(output_text)
        questions = payload.get("questions", _fallback_questions(top_gaps))
        normalized = []
        for index, question in enumerate(questions[:2], start=1):
            if not question.get("question"):
                continue
            selected_gap = top_gaps[index - 1]
            question_text = question["question"]
            # Keep UI type and wording aligned. OpenAI may rewrite a yes/no
            # availability question as a satisfaction question, which breaks FE.
            if selected_gap.get("evidence", {}).get("group") in {"policy", "amenity", "service"}:
                question_text = selected_gap["evidence"]["question_hint"]
            normalized.append(
                {
                    "id": f"q{index}",
                    "type": _question_type_for_gap(selected_gap),
                    "question": _clean_question_text(
                        question_text,
                        _question_type_for_gap(selected_gap),
                    ),
                }
            )
        return normalized or _fallback_questions(top_gaps)
    except json.JSONDecodeError:
        return _fallback_questions(top_gaps)
