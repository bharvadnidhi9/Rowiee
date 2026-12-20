from __future__ import annotations

from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class SessionIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    topic_id: str | None = None
    planned_start: datetime
    planned_end: datetime

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("title must not be empty")
        return value.strip()


class SessionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    topic_id: str | None = None
    planned_start: datetime | None = None
    planned_end: datetime | None = None
    status: Literal["planned", "completed", "cancelled"] | None = None


class SessionOut(ORMModel):
    id: str
    topic_id: str | None = None
    title: str
    planned_start: datetime
    planned_end: datetime
    status: str
    completed_at: datetime | None = None
    created_at: datetime


class AssessmentQuestionIn(BaseModel):
    prompt: str = Field(min_length=3, max_length=2000)
    choices: list[str] = Field(min_length=2, max_length=6)
    correct_answer: str = Field(min_length=1, max_length=500)
    explanation: str = Field(default="", max_length=4000)

    @field_validator("choices")
    @classmethod
    def choices_not_blank(cls, values: list[str]) -> list[str]:
        cleaned = [value.strip() for value in values]
        if any(not value for value in cleaned) or len(set(cleaned)) != len(cleaned):
            raise ValueError("choices must be non-empty and unique")
        return cleaned

    @model_validator(mode="after")
    def answer_in_choices(self) -> "AssessmentQuestionIn":
        if self.correct_answer not in self.choices:
            raise ValueError("correct_answer must be one of choices")
        return self


class AssessmentIn(BaseModel):
    title: str = Field(default="Quiz", min_length=1, max_length=300)
    topic_id: str | None = None
    time_limit_seconds: int = Field(default=600, ge=60, le=7200)
    questions: list[AssessmentQuestionIn] = Field(min_length=1, max_length=50)


class AssessmentOut(ORMModel):
    id: str
    title: str
    topic_id: str | None = None
    kind: str
    time_limit_seconds: int = 600
    question_count: int
    created_at: datetime


class AssessmentQuestionOut(ORMModel):
    id: str
    prompt: str
    choices: list[str]
    position: int


class AssessmentDetailOut(AssessmentOut):
    questions: list[AssessmentQuestionOut] = Field(default_factory=list)


class AttemptOut(ORMModel):
    id: str
    assessment_id: str
    status: str
    score: float | None = None
    started_at: datetime
    submitted_at: datetime | None = None
    expires_at: datetime | None = None
    answer_count: int = 0


class AnswerIn(BaseModel):
    question_id: str
    selected_answer: str = Field(min_length=1, max_length=500)


class AnswerOut(ORMModel):
    id: str
    question_id: str
    selected_answer: str
    is_correct: bool | None = None


class SubmitIn(BaseModel):
    reason: Literal["manual", "expiry"] = "manual"


class SubmitOut(ORMModel):
    id: str
    assessment_id: str
    status: str
    score: float
    correct_count: int
    total_questions: int
    answer_count: int
    mistakes_created: int
    already_submitted: bool = False


class ReviewAnswerOut(ORMModel):
    question_id: str
    prompt: str
    choices: list[str]
    selected_answer: str
    correct_answer: str
    is_correct: bool
    explanation: str


class ReviewOut(ORMModel):
    attempt_id: str
    score: float
    correct_count: int
    total_questions: int
    answers: list[ReviewAnswerOut]


class MistakeOut(ORMModel):
    id: str
    question_id: str
    attempt_id: str
    topic_id: str | None = None
    status: str
    prompt: str
    choices: list[str]
    selected_answer: str
    correct_answer: str
    explanation: str
    created_at: datetime
    revised_at: datetime | None = None


class MistakeUpdate(BaseModel):
    status: Literal["new", "revised"]


class ExplainIn(BaseModel):
    mode: Literal["beginner", "professor", "socratic", "exam"] = "beginner"


class TextOut(BaseModel):
    text: str


class NoteIn(BaseModel):
    title: str = Field(default="", max_length=300)
    content: str = Field(default="", max_length=100000)
    topic_id: str | None = None


class NoteOut(ORMModel):
    id: str
    title: str
    content: str
    topic_id: str | None = None
    created_at: datetime
    updated_at: datetime


class BookmarkIn(BaseModel):
    label: str = Field(default="", max_length=300)
    topic_id: str = Field(min_length=1)


class BookmarkOut(ORMModel):
    id: str
    label: str
    topic_id: str
    created_at: datetime


class ActivityOut(ORMModel):
    id: str
    topic_id: str | None = None
    topic_name: str = ""
    event_type: str
    payload: dict[str, Any]
    local_date: date | None = None
    created_at: datetime


class MasteryOut(ORMModel):
    id: str
    topic_id: str
    topic_name: str
    mastery: float
    updated_at: datetime


class StreakOut(BaseModel):
    current: int
    longest: int
    days: list[str]


class ProgressSummaryOut(BaseModel):
    total_events: int
    qualifying_days: int
    topics_completed: int
    quizzes_submitted: int
    sessions_completed: int
    mistakes_revised: int
    average_mastery: float
    weak_topics: list[dict[str, Any]]
    revision_suggestions: list[dict[str, Any]]
    streak: StreakOut
