"""Typed request/response contracts shared by all routers."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# --- Auth and profile -------------------------------------------------------

class RegisterRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=120)
    learning_goals: list[str] = Field(default_factory=list)
    preferred_style: str = "text"
    daily_minutes: int = Field(default=30, ge=5, le=480)


class LoginRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(ORMModel):
    id: str
    email: str
    display_name: str
    created_at: datetime


class PreferencesOut(ORMModel):
    learning_goals: list[str]
    preferred_style: str
    daily_minutes: int
    theme: str


class PreferencesUpdate(BaseModel):
    learning_goals: list[str] | None = None
    preferred_style: str | None = None
    daily_minutes: int | None = Field(default=None, ge=5, le=480)
    theme: str | None = None


class LearnerProfileOut(ORMModel):
    level: str
    learning_speed: str
    preferred_style: str


# --- Curriculum -------------------------------------------------------------

class DepartmentOut(ORMModel):
    id: str
    code: str
    name: str
    description: str


class SubjectCreate(BaseModel):
    department_id: str
    name: str = Field(min_length=1, max_length=160)
    description: str = ""


class SubjectOut(ORMModel):
    id: str
    name: str
    description: str
    department_id: str
    status: str
    created_at: datetime


class SyllabusCreate(BaseModel):
    subject_id: str
    title: str = Field(min_length=1, max_length=200)
    source_type: str = "manual"
    text: str = Field(default="", max_length=2_000_000)


class SyllabusOut(ORMModel):
    id: str
    subject_id: str
    title: str
    source_type: str
    status: str
    created_at: datetime


class SyllabusUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=200)


class TopicCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    chapter_id: str | None = None
    mandatory: bool = True


class TopicUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    mandatory: bool | None = None


class TopicReorder(BaseModel):
    topic_ids: list[str]


class RegenerateRequest(BaseModel):
    request: str = Field(min_length=3, max_length=2000)
    chapter_id: str | None = None


class TopicOut(ORMModel):
    id: str
    title: str
    description: str
    position: int
    mandatory: bool
    status: str


class ChapterOut(ORMModel):
    id: str
    title: str
    position: int
    mandatory: bool
    topics: list[TopicOut]


class UnitOut(ORMModel):
    id: str
    title: str
    position: int
    mandatory: bool
    chapters: list[ChapterOut]


class RoadmapOut(BaseModel):
    syllabus_id: str
    status: str
    units: list[UnitOut]
    coverage: dict


class CurriculumGenerateRequest(BaseModel):
    subject_id: str
    request: str = Field(min_length=3, max_length=2000)


# --- Learning ---------------------------------------------------------------

class LessonRequest(BaseModel):
    topic_id: str
    style: str = "simple"
    message: str | None = None


class LessonOut(ORMModel):
    id: str
    topic_id: str
    title: str
    content: dict
    provider: str
    model: str
    created_at: datetime


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    topic_id: str | None = None
    session_id: str | None = None


class ChatOut(BaseModel):
    session_id: str
    reply: str
    provider: str
    model: str


class SessionOut(ORMModel):
    id: str
    topic_id: str
    transcript: list
    provider: str
    created_at: datetime


class MasteryOut(BaseModel):
    topic_id: str
    title: str
    score: float
    evidence_count: int
    needs_revision: bool


# --- Assessment -------------------------------------------------------------

class AssessmentGenerateRequest(BaseModel):
    topic_id: str | None = None
    subject_id: str | None = None
    level: str = "concept"
    count: int = Field(default=5, ge=1, le=20)
    time_limit_minutes: int = Field(default=10, ge=1, le=180)


class QuestionOut(ORMModel):
    id: str
    prompt: str
    question_type: str
    options: list


class AssessmentOut(ORMModel):
    id: str
    title: str
    level: str
    time_limit_minutes: int
    questions: list[QuestionOut]


class AnswerSubmit(BaseModel):
    question_id: str
    response: str
    time_seconds: int = 0


class AttemptSubmitRequest(BaseModel):
    answers: list[AnswerSubmit]


class AnswerFeedbackOut(ORMModel):
    question_id: str
    score: float
    is_correct: bool
    feedback: str
    evaluation_type: str


class AttemptOut(ORMModel):
    id: str
    assessment_id: str
    total_score: float
    max_score: float
    status: str
    feedback: list[AnswerFeedbackOut]
    weak_topics: list[str]


class WeakTopicOut(BaseModel):
    topic_id: str
    title: str
    score: float
    mistake_count: int


# --- Analytics --------------------------------------------------------------

class PlanItemOut(BaseModel):
    topic_id: str
    title: str
    action: str
    reason: str


class RevisionOut(ORMModel):
    topic_id: str
    due_at: datetime
    stage: int


class DashboardOut(BaseModel):
    greeting: str
    plan: list[PlanItemOut]
    subject_progress: list[dict]
    mastery: list[MasteryOut]
    pending_assessments: int
    revisions: list[RevisionOut]
    challenge: dict | None


# --- Challenges -------------------------------------------------------------

class ChallengeTaskOut(ORMModel):
    id: str
    title: str
    description: str
    position: int
    is_complete: bool


class ChallengeOut(ORMModel):
    id: str
    title: str
    description: str
    difficulty: str
    objectives: list
    estimated_minutes: int
    deadline: datetime
    status: str
    tasks: list[ChallengeTaskOut]


class ChallengeSubmitRequest(BaseModel):
    content: str = Field(min_length=10, max_length=20000)


class ChallengeEvaluationOut(ORMModel):
    score: float
    max_score: float
    feedback: str
    evaluation_type: str


# --- Configuration ----------------------------------------------------------

class ProviderOut(ORMModel):
    name: str
    display_name: str
    enabled: bool
    capabilities: dict


class StatusOut(BaseModel):
    status: str
    database: bool
    ai_provider: str
    ai_configured: bool
    version: str
