"""Auth and subject API integration tests."""

from fastapi.testclient import TestClient


def test_register_login_and_me(client: TestClient, auth_headers: dict[str, str]) -> None:
    assert client.get("/api/v1/auth/me", headers=auth_headers).status_code == 200

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "learner@example.com", "password": "strong-passphrase-123"},
    )
    assert login.status_code == 200
    assert login.json()["token_type"] == "bearer"

    wrong = client.post(
        "/api/v1/auth/login",
        json={"email": "learner@example.com", "password": "wrong-password"},
    )
    assert wrong.status_code == 401


def test_duplicate_registration_is_rejected(client: TestClient, auth_headers: dict[str, str]) -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "learner@example.com",
            "password": "another-passphrase",
            "display_name": "Other",
        },
    )
    assert response.status_code == 409


def test_departments_and_subject_crud(client: TestClient, auth_headers: dict[str, str]) -> None:
    departments = client.get("/api/v1/subjects/departments", headers=auth_headers)
    assert departments.status_code == 200
    codes = {item["code"] for item in departments.json()}
    assert {"competitive_exam", "ai_ml_cs", "personal_philosophy"} <= codes

    department_id = next(
        item["id"] for item in departments.json() if item["code"] == "ai_ml_cs"
    )
    created = client.post(
        "/api/v1/subjects",
        headers=auth_headers,
        json={"department_id": department_id, "name": "Machine Learning"},
    )
    assert created.status_code == 201, created.text

    listed = client.get("/api/v1/subjects", headers=auth_headers)
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    archived = client.delete(
        f"/api/v1/subjects/{created.json()['id']}", headers=auth_headers
    )
    assert archived.status_code == 200
    assert archived.json()["status"] == "archived"
    assert client.get("/api/v1/subjects", headers=auth_headers).json() == []


def test_protected_route_requires_token(client: TestClient) -> None:
    assert client.get("/api/v1/subjects").status_code == 401
