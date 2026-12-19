"""FastAPI entry point for the Rowiee backend."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import (
    account,
    ai_alias,
    api_router,
    analytics,
    assessments,
    auth,
    challenges,
    config,
    curriculum,
    learning,
    progress_alias,
    subjects,
    spaces,
    teacher_alias,
)
from app.core.config import get_settings
from app.core.rate_limit import RateLimitMiddleware
from app.database.session import init_db
from app.schemas.health import HealthResponse

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Dev fallback table creation; production uses Alembic migrations."""
    init_db()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend API for the Rowiee personal AI teacher.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS if settings.CORS_ORIGINS else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)

for router in (
    auth.router,
    config.router,
    subjects.router,
    curriculum.router,
    learning.router,
    assessments.router,
    analytics.router,
    challenges.router,
    teacher_alias.router,
    progress_alias.router,
    spaces.router,
    ai_alias.router,
    account.router,
):
    app.include_router(router, prefix=settings.API_V1_PREFIX)

app.add_middleware(RateLimitMiddleware)


@app.get("/health", response_model=HealthResponse, tags=["system"])
def health() -> HealthResponse:
    """Liveness endpoint; no database or AI provider is contacted."""
    return HealthResponse(status="ok", service="rowiee-api", version=settings.VERSION)
