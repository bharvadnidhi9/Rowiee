from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.services.prompts import MODES


class ConversationIn(BaseModel):
    title: str = Field(default="New conversation", min_length=1, max_length=300)
    mode: str = "beginner"
    space_id: Optional[str] = None
    topic_id: Optional[str] = None

    @field_validator("mode")
    @classmethod
    def valid_mode(cls, value: str) -> str:
        value = value.lower()
        if value not in MODES:
            raise ValueError(f"mode must be one of {', '.join(MODES)}")
        return value


class ConversationUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=300)
    mode: Optional[str] = None
    space_id: Optional[str] = None
    topic_id: Optional[str] = None

    @field_validator("mode")
    @classmethod
    def valid_mode(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.lower()
        if value not in MODES:
            raise ValueError(f"mode must be one of {', '.join(MODES)}")
        return value


class ConversationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    mode: str
    space_id: Optional[str] = None
    topic_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    message_count: int = 0


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    role: str
    content: str
    source_refs: list[dict[str, Any]] = Field(default_factory=list)
    created_at: datetime


class ConversationDetailOut(ConversationOut):
    messages: list[MessageOut] = Field(default_factory=list)


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    mode: str = "beginner"
    conversation_id: Optional[str] = None
    space_id: Optional[str] = None
    topic_id: Optional[str] = None

    @field_validator("message")
    @classmethod
    def message_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("message must not be empty")
        return value.strip()

    @field_validator("mode")
    @classmethod
    def valid_mode(cls, value: str) -> str:
        value = value.lower()
        if value not in MODES:
            raise ValueError(f"mode must be one of {', '.join(MODES)}")
        return value


class SourceRefOut(BaseModel):
    id: str
    source_id: str
    chunk_index: int
    text: str
    filename: str
    rank: float


class AIStatusOut(BaseModel):
    configured: bool
    model: str
    model_verified: Optional[bool] = None
    resolved_model: Optional[str] = None
    message: str


class QuizQuestionSchema(BaseModel):
    prompt: str = Field(min_length=3)
    choices: list[str] = Field(min_length=2, max_length=6)
    correct_answer: str = Field(min_length=1)
    explanation: str = Field(default="")

    @model_validator(mode="after")
    def answer_must_be_a_choice(self) -> "QuizQuestionSchema":
        if self.correct_answer not in self.choices:
            raise ValueError("correct_answer must be one of choices")
        return self


class QuizSchema(BaseModel):
    questions: list[QuizQuestionSchema] = Field(min_length=1, max_length=20)


class QuizIn(BaseModel):
    space_id: Optional[str] = None
    topic_id: Optional[str] = None
    count: int = Field(default=5, ge=1, le=20)
    difficulty: str = Field(default="mixed", max_length=40)


class QuizOut(BaseModel):
    questions: list[QuizQuestionSchema]
    source_refs: list[SourceRefOut] = Field(default_factory=list)
    mode: str = "exam"


class ExplainIn(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    mode: str = "beginner"
    space_id: Optional[str] = None
    topic_id: Optional[str] = None


class TextOut(BaseModel):
    text: str
    source_refs: list[SourceRefOut] = Field(default_factory=list)


class SummarizeIn(BaseModel):
    source_id: Optional[str] = None
    space_id: Optional[str] = None
    topic_id: Optional[str] = None
    max_words: int = Field(default=250, ge=30, le=1000)
