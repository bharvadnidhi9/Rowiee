"""Blueprint-compatible /ai configuration contract (no secrets exposed)."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.ai.model_config import TASK_MODELS
from app.core.config import get_settings
from app.database.session import get_db
from app.models.entities import LearnerProfile, User, UserPreferences
from app.schemas.dto import ProviderOut
from app.services.auth import get_current_user

router = APIRouter(prefix="/ai", tags=["ai-configuration"])


class ModelPreference(BaseModel):
    preferred_style: str | None = None


@router.get("/providers", response_model=list[ProviderOut])
def providers(_user: User = Depends(get_current_user)) -> list[ProviderOut]:
    settings = get_settings()
    return [
        ProviderOut(
            name="openai",
            display_name="OpenAI",
            enabled=bool(settings.OPENAI_API_KEY),
            capabilities={"structured": True, "streaming": False},
        ),
        ProviderOut(
            name="gemini",
            display_name="Google Gemini",
            enabled=bool(settings.GEMINI_API_KEY),
            capabilities={"structured": True, "streaming": False},
        ),
        ProviderOut(
            name="local-template",
            display_name="Local deterministic templates (offline development)",
            enabled=not (settings.OPENAI_API_KEY or settings.GEMINI_API_KEY),
            capabilities={"structured": True, "live_model": False},
        ),
    ]


@router.get("/models")
def models(_user: User = Depends(get_current_user)) -> dict:
    """Task-to-model policy. Model IDs are not secrets."""
    return {
        task: {
            "complexity": policy.complexity,
            "openai_model": policy.openai_model,
            "gemini_model": policy.gemini_model,
        }
        for task, policy in TASK_MODELS.items()
    }


@router.patch("/preferences")
def set_preference(
    payload: ModelPreference,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    if not payload.preferred_style:
        return {"preferred_style": "unchanged"}
    prefs = db.query(UserPreferences).filter(UserPreferences.user_id == user.id).first()
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == user.id).first()
    if prefs:
        prefs.preferred_style = payload.preferred_style
    if profile:
        profile.preferred_style = payload.preferred_style
    db.commit()
    return {"preferred_style": payload.preferred_style}
