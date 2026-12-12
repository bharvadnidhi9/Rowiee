"""Tests for the Phase 0 backend skeleton."""

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import Settings
from app.main import app


def test_health_endpoint_returns_live_status() -> None:
    response = TestClient(app).get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "rowiee-api",
        "version": "1.0.0",
    }


def test_production_rejects_development_secret() -> None:
    with pytest.raises(ValidationError, match="generated random secret"):
        Settings(ENVIRONMENT="production", JWT_SECRET_KEY="dev-only-secret-change-me")
