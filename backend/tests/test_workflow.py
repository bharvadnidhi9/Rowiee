"""End-to-end V1 workflow test using the deterministic local provider."""

from fastapi.testclient import TestClient


def test_full_learning_workflow(client: TestClient, auth_headers: dict[str, str]) -> None:
    headers = auth_headers

    providers = client.get("/api/v1/config/providers", headers=headers)
    assert providers.status_code == 200
    local = next(item for item in providers.json() if item["name"] == "local-template")
    assert local["enabled"] is True

    departments = client.get("/api/v1/subjects/departments", headers=headers).json()
    department_id = next(item["id"] for item in departments if item["code"] == "ai_ml_cs")
    subject = client.post(
        "/api/v1/subjects",
        headers=headers,
        json={"department_id": department_id, "name": "Machine Learning"},
    )
    assert subject.status_code == 201
    subject_id = subject.json()["id"]

    syllabus = client.post(
        "/api/v1/curriculum/syllabus",
        headers=headers,
        json={
            "subject_id": subject_id,
            "title": "ML syllabus",
            "source_type": "manual",
            "text": "Unit 1\nChapter 1\nTopic Supervised Learning\nTopic Neural Networks",
        },
    )
    assert syllabus.status_code == 201, syllabus.text
    syllabus_id = syllabus.json()["id"]

    roadmap = client.get(f"/api/v1/curriculum/{syllabus_id}/roadmap", headers=headers)
    assert roadmap.status_code == 200
    body = roadmap.json()
    assert body["coverage"]["total_topics"] == 2
    assert body["status"] == "draft"
    topics = [
        topic
        for unit in body["units"]
        for chapter in unit["chapters"]
        for topic in chapter["topics"]
    ]
    assert {topic["title"] for topic in topics} == {
        "Supervised Learning",
        "Neural Networks",
    }

    approved = client.post(f"/api/v1/curriculum/{syllabus_id}/approve", headers=headers)
    assert approved.json()["status"] == "approved"

    lesson = client.post(
        "/api/v1/learning/lessons",
        headers=headers,
        json={"topic_id": topics[0]["id"], "style": "simple"},
    )
    assert lesson.status_code == 201, lesson.text
    assert lesson.json()["content"]["steps"]
    assert lesson.json()["provider"] == "local-template"

    chat = client.post(
        "/api/v1/learning/chat",
        headers=headers,
        json={"message": "Explain the first step", "topic_id": topics[0]["id"]},
    )
    assert chat.status_code == 200, chat.text
    assert chat.json()["reply"]

    assessment = client.post(
        "/api/v1/assessments/generate",
        headers=headers,
        json={"topic_id": topics[0]["id"], "level": "concept", "count": 2},
    )
    assert assessment.status_code == 201, assessment.text
    questions = assessment.json()["questions"]
    assert len(questions) == 2

    attempt = client.post(
        f"/api/v1/assessments/{assessment.json()['id']}/attempts",
        headers=headers,
        json={
            "answers": [
                {
                    "question_id": questions[0]["id"],
                    "response": questions[0]["options"][0],
                    "time_seconds": 5,
                },
                {
                    "question_id": questions[1]["id"],
                    "response": questions[1]["options"][1],
                    "time_seconds": 8,
                },
            ]
        },
    )
    assert attempt.status_code == 201, attempt.text
    assert attempt.json()["total_score"] == 1.0
    assert attempt.json()["feedback"][0]["evaluation_type"] == "deterministic"

    weak = client.get("/api/v1/assessments/weak-topics", headers=headers)
    assert weak.status_code == 200
    assert weak.json()
    assert weak.json()[0]["topic_id"] == topics[0]["id"]

    dashboard = client.get("/api/v1/analytics/dashboard", headers=headers)
    assert dashboard.status_code == 200
    dash = dashboard.json()
    assert dash["plan"]
    assert dash["pending_assessments"] == 0
    assert dash["subject_progress"][0]["total_topics"] == 2

    challenge = client.post("/api/v1/challenges/generate", headers=headers)
    assert challenge.status_code == 201, challenge.text
    challenge_id = challenge.json()["id"]
    assert challenge.json()["status"] == "proposed"

    accepted = client.post(f"/api/v1/challenges/{challenge_id}/accept", headers=headers)
    assert accepted.json()["status"] == "accepted"
    for task in accepted.json()["tasks"]:
        completed = client.post(
            f"/api/v1/challenges/{challenge_id}/tasks/{task['id']}/complete",
            headers=headers,
        )
        assert completed.json()["is_complete"] is True

    submitted = client.post(
        f"/api/v1/challenges/{challenge_id}/submit",
        headers=headers,
        json={"content": "I reviewed supervised learning and completed the exercise."},
    )
    assert submitted.status_code == 200, submitted.text
    assert submitted.json()["evaluation_type"] == "estimated"

    history = client.get("/api/v1/challenges", headers=headers)
    assert history.json()[0]["status"] == "completed"


def test_upload_and_isolation(client: TestClient, auth_headers: dict[str, str]) -> None:
    departments = client.get(
        "/api/v1/subjects/departments", headers=auth_headers
    ).json()
    department_id = departments[0]["id"]
    subject = client.post(
        "/api/v1/subjects",
        headers=auth_headers,
        json={"department_id": department_id, "name": "Exam Prep"},
    ).json()

    uploaded = client.post(
        "/api/v1/curriculum/upload",
        headers=auth_headers,
        data={"subject_id": subject["id"], "title": "Uploaded outline"},
        files={"file": ("syllabus.txt", b"Unit 1\nChapter 1\nTopic Photosynthesis", "text/plain")},
    )
    assert uploaded.status_code == 201, uploaded.text
    roadmap = client.get(
        f"/api/v1/curriculum/{uploaded.json()['id']}/roadmap", headers=auth_headers
    )
    assert roadmap.json()["coverage"]["total_topics"] == 1

    other = client.post(
        "/api/v1/auth/register",
        json={
            "email": "second@example.com",
            "password": "another-passphrase",
            "display_name": "Second",
        },
    ).json()
    other_headers = {"Authorization": f"Bearer {other['access_token']}"}
    assert (
        client.get(f"/api/v1/curriculum/{uploaded.json()['id']}/roadmap", headers=other_headers).status_code
        == 404
    )
