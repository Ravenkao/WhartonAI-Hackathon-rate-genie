from datetime import date
from typing import Any

from pydantic import BaseModel, Field


class GenerateQuestionsRequest(BaseModel):
    property_id: str = Field(alias="eg_property_id")
    renovation_date: date | None = None

    model_config = {"populate_by_name": True}


class GapQuestion(BaseModel):
    id: str
    question: str


class GenerateQuestionsResponse(BaseModel):
    questions: list[GapQuestion]


class SubmitResponseItem(BaseModel):
    topic: str
    raw_text: str
    submitted_at: date


class SubmitResponsesRequest(BaseModel):
    property_id: str = Field(alias="eg_property_id")
    responses: list[SubmitResponseItem]

    model_config = {"populate_by_name": True}


class SubmitResponsesResponse(BaseModel):
    property_id: str
    packaged_before: list[dict[str, Any]]
    packaged_after: list[dict[str, Any]]
