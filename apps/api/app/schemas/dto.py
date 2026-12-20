from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator
from typing import List
from datetime import datetime

class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    name: str = ""
    timezone: str = "UTC"

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: EmailStr
    name: str
    timezone: str
    created_at: datetime

class SpaceIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str = ""

    @field_validator('name')
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('name must not be empty')
        return v.strip()

class SpaceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    description: str
    position: int
    created_at: datetime

class SubjectIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    @field_validator('name')
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('name must not be empty')
        return v.strip()

class SubjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    space_id: str
    name: str
    position: int
    created_at: datetime

class ChapterIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    @field_validator('name')
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('name must not be empty')
        return v.strip()

class ChapterOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    subject_id: str
    name: str
    position: int
    created_at: datetime

class TopicIn(BaseModel):
    name: str = Field(min_length=1, max_length=300)
    @field_validator('name')
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError('name must not be empty')
        return v.strip()

class TopicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    chapter_id: str
    name: str
    position: int
    created_at: datetime

class ReorderIn(BaseModel):
    ordered_ids: List[str]

class BulkImportIn(BaseModel):
    """Paste a list of lines. Each non-empty line becomes a topic."""
    text: str = Field(min_length=1, max_length=20000)
