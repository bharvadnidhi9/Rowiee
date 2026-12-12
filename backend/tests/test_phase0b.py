"""Tests for Phase 0b hardening: auth revocation, curriculum editing, aliases, privacy."""

from fastapi import FastAPI
from fastapi.testclient import TestClient


def _subject_and_syllabus(client: TestClient, headers: dict[str, str]) -> tuple[str, str]:
    departments = client.get("/api/v1/subjects/departments", headers=headers).json()
    department_id = departments[0]["id"]
    subject = client.post(
        "/api/v1/subjects",
        headers=headers,
        json={"department_id": department_id, "name": "Editing test"},
    ).json()
    syllabus = client.post(
        "/api/v1/curriculum/syllabus",
        headers=headers,
        json={
            "subject_id": subject["id"],
            "title": "Editable outline",
            "source_type": "manual",
            "text": "Unit 1\nChapter 1\nTopic Original",
        },
    ).json()
    return subject["id"], syllabus["id"]


def test_refresh_and_logout_revokes_tokens(client: TestClient, auth_headers: dict[str, str]) -> None:
    refreshed = client.post("/api/v1/auth/refresh", headers=auth_headers)
    assert refreshed.status_code == 200
    assert refreshed.json()["access_token"]

    logout = client.post("/api/v1/auth/logout", headers=auth_headers)
    assert logout.json()["status"] == "logged_out"
    assert client.get("/api/v1/auth/me", headers=auth_headers).status_code == 401


def test_curriculum_editing(client: TestClient, auth_headers: dict[str, str]) -> None:
    _subject_id, syllabus_id = _subject_and_syllabus(client, auth_headers)
    base = f"/api/v1/curriculum/{syllabus_id}"

    renamed = client.patch(base, headers=auth_headers, json={"title": "New title"})
    assert renamed.status_code == 200
    assert renamed.json()["title"] == "New title"

    created = client.post(
        f"{base}/topics",
        headers=auth_headers,
        json={"title": "Added topic", "description": "d", "mandatory": True},
    )
    assert created.status_code == 201
    topic_id = created.json()["id"]

    edited = client.patch(
        f"{base}/topics/{topic_id}",
        headers=auth_headers,
        json={"title": "Renamed topic", "mandatory": False},
    )
    assert edited.json()["title"] == "Renamed topic"
    assert edited.json()["mandatory"] is False

    roadmap = client.get(f"{base}/roadmap", headers=auth_headers).json()
    topics = [t for u in roadmap["units"] for c in u["chapters"] for t in c["topics"]]
    ordered = [topics[1]["id"], topics[0]["id"]]
    assert client.post(
        f"{base}/topics/reorder", headers=auth_headers, json={"topic_ids": ordered}
    ).status_code == 204

    assert client.delete(f"{base}/topics/{topic_id}", headers=auth_headers).status_code == 204

    regenerated = client.post(
        f"{base}/regenerate",
        headers=auth_headers,
        json={"request": "Cover the basics of this chapter"},
    )
    assert regenerated.status_code == 200
    assert regenerated.json()["topics"]
    assert client.get(f"{base}/roadmap", headers=auth_headers).status_code == 200


def test_blueprint_api_aliases(client: TestClient, auth_headers: dict[str, str]) -> None:
    _subject_id, _syllabus_id = _subject_and_syllabus(client, auth_headers)
    session = client.post(
        "/api/v1/teacher/sessions", headers=auth_headers, json={"topic_id": None}
    )
    assert session.status_code == 201

    message = client.post(
        f"/api/v1/teacher/sessions/{session.json()['id']}/messages",
        headers=auth_headers,
        json={"message": "What is this topic about?"},
    )
    assert message.status_code == 200
    assert message.json()["reply"]

    history = client.get("/api/v1/teacher/history", headers=auth_headers)
    assert history.json()

    progress = client.get("/api/v1/progress/overview", headers=auth_headers)
    assert progress.status_code == 200
    assert client.get("/api/v1/progress/weak-topics", headers=auth_headers).status_code == 200
    assert client.get("/api/v1/progress/revisions", headers=auth_headers).status_code == 200

    models = client.get("/api/v1/ai/models", headers=auth_headers)
    assert "teaching" in models.json()
    assert client.patch(
        "/api/v1/ai/preferences", headers=auth_headers, json={"preferred_style": "visual"}
    ).status_code == 200


def test_export_and_delete_account(client: TestClient, auth_headers: dict[str, str]) -> None:
    exported = client.get("/api/v1/account/export", headers=auth_headers)
    assert exported.status_code == 200
    assert exported.json()["user"]["email"] == "learner@example.com"

    deleted = client.delete("/api/v1/account", headers=auth_headers)
    assert deleted.status_code == 200
    assert client.get("/api/v1/auth/me", headers=auth_headers).status_code == 401


def test_rate_limit_middleware_returns_429() -> None:
    from app.core.rate_limit import RateLimitMiddleware

    limited = FastAPI()
    limited.add_middleware(RateLimitMiddleware, limit=2)

    @limited.get("/ping")
    def ping() -> dict[str, str]:
        return {"status": "ok"}

    with TestClient(limited) as test_client:
        assert test_client.get("/ping").status_code == 200
        assert test_client.get("/ping").status_code == 200
        assert test_client.get("/ping").status_code == 429
