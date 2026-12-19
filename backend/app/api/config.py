"""Expose non-secret provider capabilities and system status to the app."""

from __future__ import annotations

from fastapi import APIRouter, Depends

import logging
from sqlalchemy import text

from app.core.config import get_settings
from app.database.session import SessionLocal
from app.schemas.dto import ProviderOut, StatusOut
from app.services.auth import get_current_user
from app.models.entities import User

logger = logging.getLogger(__name__)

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


@router.get("/status", response_model=StatusOut)
def system_status() -> StatusOut:
    """Return backend health and AI configuration status (no secrets)."""
    settings = get_settings()
    db_ok = False
    try:
        db = SessionLocal()
        db.scalar(text("SELECT 1"))
        db.close()
        db_ok = True
    except Exception as exc:  # noqa: BLE001
        logger.warning("Database health check failed: %s", exc)
        db_ok = False
    return StatusOut(
        status="ok" if db_ok else "degraded",
        database=db_ok,
        ai_provider=settings.AI_PROVIDER_PRIMARY,
        ai_configured=bool(settings.OPENAI_API_KEY or settings.GEMINI_API_KEY),
        version=settings.VERSION,
    )
