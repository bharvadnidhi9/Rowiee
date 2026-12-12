"""Expose non-secret provider capabilities to the app."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.config import get_settings
from app.schemas.dto import ProviderOut
from app.services.auth import get_current_user
from app.models.entities import User

router = APIRouter(prefix="/config", tags=["config"])


@router.get("/providers", response_model=list[ProviderOut])
def providers(_user: User = Depends(get_current_user)) -> list[ProviderOut]:
    """Never returns keys, model secrets or internal endpoints."""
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
