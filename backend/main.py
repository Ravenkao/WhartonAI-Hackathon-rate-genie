import random

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.data_loader import get_property_context
from backend.gap_analysis import score_topics
from backend.models import (
    GenerateQuestionsRequest,
    GenerateQuestionsResponse,
    GapQuestion,
    SubmitResponsesRequest,
    SubmitResponsesResponse,
)
from backend.question_generator import generate_questions


app = FastAPI(title="RateGenie Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TOP_FIVE_SELECTION_WEIGHTS = [0.40, 0.30, 0.15, 0.10, 0.05]


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


def _serialize_gap(item) -> dict:
    return {
        "topic": item.topic,
        "score": item.final_score,
        "reason": item.reason,
        "layer_1_recency": item.layer_1_recency,
        "layer_2_decay_multiplier": item.layer_2_decay_multiplier,
        "layer_3_renovation_multiplier": item.layer_3_renovation_multiplier,
        "missingness": item.missingness,
        "conflict": item.conflict,
        "answerability": item.answerability,
        "review_relevance": item.review_relevance,
        "evidence": item.evidence,
    }


def _select_weighted_gaps(scored_items, limit: int = 2) -> list[dict]:
    def pick_from_group(groups: set[str]):
        candidates = [
            item for item in scored_items if item.evidence.get("group") in groups
        ][: len(TOP_FIVE_SELECTION_WEIGHTS)]
        if not candidates:
            return None
        weights = TOP_FIVE_SELECTION_WEIGHTS[: len(candidates)]
        return random.choices(candidates, weights=weights, k=1)[0]

    selected_items = []
    service = pick_from_group({"service"})
    if service and service not in selected_items:
        selected_items.append(service)

    policy_or_amenity = pick_from_group({"policy", "amenity"})
    if policy_or_amenity and policy_or_amenity not in selected_items:
        selected_items.append(policy_or_amenity)

    if len(selected_items) < limit:
        for item in scored_items:
            if item not in selected_items:
                selected_items.append(item)
            if len(selected_items) == limit:
                break

    return [_serialize_gap(item) for item in selected_items[:limit]]


@app.post("/generate-questions", response_model=GenerateQuestionsResponse)
def generate_questions_endpoint(payload: GenerateQuestionsRequest) -> GenerateQuestionsResponse:
    try:
        property_row, reviews = get_property_context(payload.property_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    scored = score_topics(
        property_row=property_row,
        reviews=reviews,
        renovation_date=payload.renovation_date,
    )
    top_gaps = _select_weighted_gaps(scored, limit=2)
    questions_payload = generate_questions(
        property_id=payload.property_id,
        property_row=property_row,
        top_gaps=top_gaps,
        current_review_text="",
        current_review_title="",
        recent_reviews=reviews,
    )
    simplified_questions = [
        {
            "id": question.get("id", f"q{index}"),
            "type": question["type"],
            "question": question["question"],
        }
        for index, question in enumerate(questions_payload[:2], start=1)
    ]
    return GenerateQuestionsResponse(questions=[GapQuestion(**question) for question in simplified_questions])


@app.get("/debug/gaps/{property_id}")
def debug_gaps_endpoint(property_id: str) -> dict:
    try:
        property_row, reviews = get_property_context(property_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    scored = score_topics(property_row=property_row, reviews=reviews)
    return {
        "property_id": property_id,
        "city": property_row.get("city"),
        "country": property_row.get("country"),
        "review_count": len(reviews),
        "top_gaps": [_serialize_gap(item) for item in scored[:5]],
    }


@app.post("/submit-responses", response_model=SubmitResponsesResponse)
def submit_responses_endpoint(payload: SubmitResponsesRequest) -> SubmitResponsesResponse:
    try:
        property_row, reviews = get_property_context(payload.property_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    scored = score_topics(property_row=property_row, reviews=reviews)
    packaged_before = [
        {
            "topic": item.topic,
            "score": item.final_score,
            "reason": item.reason,
            "last_mention_date": item.evidence["last_mention_date"],
        }
        for item in scored[:2]
    ]
    packaged_after = [
        {
            "question_id": item.question_id,
            "type": item.type,
            "answer": item.answer,
            "raw_text": item.raw_text,
            "date": item.submitted_at.isoformat() if item.submitted_at else None,
        }
        for item in payload.responses
    ]
    return SubmitResponsesResponse(
        property_id=payload.property_id,
        packaged_before=packaged_before,
        packaged_after=packaged_after,
    )
