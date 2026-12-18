"""Environment-driven settings.

Secrets are read from the environment (or a local .env file) and are never
written into the database or sent to the Android client.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Validated application settings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    ENVIRONMENT: Literal["development", "test", "production"] = "development"
    PROJECT_NAME: str = "Rowiee API"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./rowiee.db"

    JWT_SECRET_KEY: str = "dev-only-secret-change-me-please-use-a-random-48-byte-key"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    AI_PROVIDER_PRIMARY: str = "openai"
    AI_PROVIDER_FALLBACK: str | None = "gemini"
    OPENAI_API_KEY: str | None = None
    GEMINI_API_KEY: str | None = None
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:8080", "http://127.0.0.1:8080"]

    @model_validator(mode="after")
    def _require_generated_secret_in_production(self) -> "Settings":
        if self.ENVIRONMENT == "production" and (
            len(self.JWT_SECRET_KEY) < 32 or "dev-only" in self.JWT_SECRET_KEY
        ):
            raise ValueError(
                "JWT_SECRET_KEY must be a generated random secret in production"
            )
        return self


@lru_cache
def get_settings() -> Settings:
    """Return the cached settings instance for the running process."""
    return Settings()
