"""FastAPI entry point for the Rowiee backend."""

from fastapi import FastAPI

from app.api import api_router
from app.core.config import get_settings
from app.schemas.health import HealthResponse

settings = get_settings()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend API for the Rowiee personal AI teacher.",
)
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/health", response_model=HealthResponse, tags=["system"])
def health() -> HealthResponse:
    """Liveness endpoint; no database or AI provider is contacted."""
    return HealthResponse(status="ok", service="rowiee-api", version=settings.VERSION)
