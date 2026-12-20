from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class SourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    space_id: Optional[str] = None
    filename: str
    stored_name: str
    content_type: str
    size_bytes: int
    status: str
    method: str
    error_message: str
    created_at: datetime


class StructureNode(BaseModel):
    id: Optional[str] = None
    name: str = Field(min_length=1, max_length=300)
    confidence: float = 1.0
    children: list["StructureNode"] = Field(default_factory=list)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("name must not be empty")
        return value

    @field_validator("confidence")
    @classmethod
    def bound_confidence(cls, value: float) -> float:
        return max(0.0, min(1.0, value))


StructureNode.model_rebuild()


class StructureOut(BaseModel):
    source_id: str
    method: str
    subjects: list[StructureNode]
    raw_text_preview: str = ""


class ConfirmNode(BaseModel):
    id: Optional[str] = None
    name: str = Field(min_length=1, max_length=300)
    children: list["ConfirmNode"] = Field(default_factory=list)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("name must not be empty")
        return value


ConfirmNode.model_rebuild()


class ConfirmIn(BaseModel):
    space_id: str
    subjects: list[ConfirmNode] = Field(min_length=1)


class ChunkOut(BaseModel):
    id: str
    source_id: str
    chunk_index: int
    text: str
    meta: dict[str, Any] = Field(default_factory=dict)


class RetrieveIn(BaseModel):
    query: str = Field(min_length=1, max_length=500)
    space_id: Optional[str] = None
    subject_id: Optional[str] = None
    topic_id: Optional[str] = None
    top_k: int = Field(default=5, ge=1, le=20)


class RetrievedChunkOut(ChunkOut):
    rank: float
    filename: str
