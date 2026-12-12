"""Structured output schemas for AI calls."""

from __future__ import annotations

from pydantic import BaseModel, Field


class LessonContent(BaseModel):
    title: str
    summary: str
    prerequisites: list[str] = Field(default_factory=list)
    steps: list[str]
    examples: list[str] = Field(default_factory=list)
    comprehension_questions: list[str] = Field(default_factory=list)


class ChatReply(BaseModel):
    reply: str


class QuestionSpec(BaseModel):
    prompt: str
    question_type: str = "mcq"
    options: list[str] = Field(default_factory=list)
    correct_answer: str
    explanation: str
    rubric: str = ""


class QuestionSet(BaseModel):
    questions: list[QuestionSpec]


class ChapterSpec(BaseModel):
    title: str
    topics: list[str]


class UnitSpec(BaseModel):
    title: str
    chapters: list[ChapterSpec]


class CurriculumSpec(BaseModel):
    units: list[UnitSpec]


class ChallengeSpec(BaseModel):
    title: str
    description: str
    objectives: list[str]
    tasks: list[str]


class EvaluationSpec(BaseModel):
    score: float = Field(ge=0, le=100)
    feedback: str
