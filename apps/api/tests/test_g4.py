from __future__ import annotations

import os
import tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from hypothesis import given, settings, strategies as st
from sqlalchemy import create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

G4_DB_PATH = Path(tempfile.gettempdir()) / "rowiee-test-g4.db"
os.environ["DATABASE_URL"] = f"sqlite+pysqlite:///{G4_DB_PATH.as_posix()}"
os.environ["JWT_SECRET"] = "test-secret"
os.environ["GEMINI_API_KEY"] = ""

from app.core.config import settings as app_settings
from app.db.session import Base, get_db
from app.main import app
from app.models.entities import Answer, Attempt, Question, utcnow
from app.services import gemini
from app.services.learning import (
    is_qualifying_event,
    local_day,
    mastery_after_quiz,
    mastery_after_revision,
    overlaps,
    qualifying_days,
    score_percent,
    streak_from_days,
    summarize_events,
)

engine = create_engine(
    os.environ["DATABASE_URL"],
    connect_args={"check_same_thread": False},
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_db(tmp_path, monkeypatch):
    app.dependency_overrides[get_db] = override_get_db
    monkeypatch.setattr(app_settings, "gemini_api_key", "")
    monkeypatch.setattr(app_settings, "upload_dir", str(tmp_path))
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    app.dependency_overrides.clear()


def auth_client(email="g4@example.com", tz="UTC"):
    c = TestClient(app)
    response = c.post(
        "/api/auth/register",
        json={"email": email, "password": "password123", "name": "G4", "timezone": tz},
    )
    assert response.status_code == 200, response.text
    return c


def topic_for(c, name="Topic"):
    space = c.post("/api/spaces", json={"name": "Space", "description": ""}).json()
    subject = c.post(f"/api/spaces/{space['id']}/subjects", json={"name": "Subject"}).json()
    chapter = c.post(f"/api/subjects/{subject['id']}/chapters", json={"name": "Chapter"}).json()
    topic = c.post(
        f"/api/chapters/{chapter['id']}/topics", json={"name": name}
    ).json()
    return space, subject, chapter, topic


def assessment_for(c, topic_id=None, count=3, time_limit=600):
    questions = []
    for i in range(count):
        questions.append(
            {
                "prompt": f"Question {i + 1}?",
                "choices": ["right", "wrong"],
                "correct_answer": "right",
                "explanation": f"Explanation {i + 1}",
            }
        )
    response = c.post(
        "/api/assessments",
        json={
            "title": "G4 quiz",
            "topic_id": topic_id,
            "time_limit_seconds": time_limit,
            "questions": questions,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def events_of(c, event_type=None):
    response = c.get("/api/progress/activity", params={"limit": 500})
    assert response.status_code == 200, response.text
    rows = response.json()
    if event_type:
        rows = [row for row in rows if row["event_type"] == event_type]
    return rows


# ---------------------------------------------------------------------------
# Pure logic
# ---------------------------------------------------------------------------


@given(correct=st.integers(0, 30), total=st.integers(1, 30))
@settings(max_examples=100)
def test_score_percent_properties(correct, total):
    correct = min(correct, total)
    score = score_percent(correct, total)
    assert 0.0 <= score <= 100.0
    assert score == round(correct / total * 100, 2)
    if correct < total:
        assert score_percent(correct + 1, total) >= score


@given(
    old=st.floats(min_value=0, max_value=1, allow_nan=False),
    fraction=st.floats(min_value=0, max_value=1, allow_nan=False),
)
@settings(max_examples=100)
def test_mastery_formula_and_bounds(old, fraction):
    quiz = mastery_after_quiz(old, fraction)
    assert 0.0 <= quiz <= 1.0
    assert quiz == round(max(0.0, min(1.0, 0.7 * old + 0.3 * fraction)), 6)
    revision = mastery_after_revision(old)
    assert revision >= old - 1e-9
    assert revision <= 1.0


@given(
    a=st.integers(0, 100),
    b=st.integers(0, 100),
    c=st.integers(0, 100),
    d=st.integers(0, 100),
)
@settings(max_examples=100)
def test_overlap_is_symmetric_and_ignores_adjacent(a, b, c, d):
    base = datetime(2026, 12, 20, tzinfo=timezone.utc)

    def at(minute):
        return base + timedelta(minutes=minute)

    a1, a2 = sorted((a, b))
    b1, b2 = sorted((c, d))
    result = overlaps(at(a1), at(a2), at(b1), at(b2))
    assert result == overlaps(at(b1), at(b2), at(a1), at(a2))
    if a2 == b1 or b2 == a1:
        assert result is False
    if a2 <= b1 or b2 <= a1:
        assert result is False


@given(
    event_types=st.lists(
        st.sampled_from(
            [
                "topic_completed",
                "quiz_submitted",
                "session_completed",
                "mistake_revised",
                "app_opened",
            ]
        ),
        max_size=30,
    ),
    counts=st.lists(st.integers(0, 5), min_size=30, max_size=30),
)
@settings(max_examples=50)
def test_summary_equals_recomputation(event_types, counts):
    events = [
        {
            "event_type": event_type,
            "payload": {"answer_count": answer_count, "knowledge_check": True},
        }
        for event_type, answer_count in zip(event_types, counts)
    ]
    expected = Counter(event["event_type"] for event in events)
    assert summarize_events(events) == dict(expected)


def test_streak_qualification_and_time_boundaries():
    day = date(2026, 12, 20)
    events = [
        {"event_type": "app_opened", "payload": {}, "local_date": day},
        {
            "event_type": "topic_completed",
            "payload": {"knowledge_check": False},
            "local_date": day,
        },
        {
            "event_type": "quiz_submitted",
            "payload": {"answer_count": 2},
            "local_date": day,
        },
        {
            "event_type": "session_completed",
            "payload": {},
            "local_date": day - timedelta(days=1),
        },
        {
            "event_type": "quiz_submitted",
            "payload": {"answer_count": 3},
            "local_date": day - timedelta(days=2),
        },
        {"event_type": "mistake_revised", "payload": {}, "local_date": day - timedelta(days=3)},
    ]
    days = qualifying_days(events)
    assert day not in days
    assert streak_from_days(days, day)["current"] == 3

    assert streak_from_days(set(), day)["current"] == 0
    assert streak_from_days({day - timedelta(days=2)}, day)["current"] == 0

    leap = {date(2024, 2, 28), date(2024, 2, 29), date(2024, 3, 1)}
    assert streak_from_days(leap, date(2024, 3, 1))["current"] == 3

    assert is_qualifying_event({"event_type": "session_completed", "payload": {}}) is True
    assert is_qualifying_event({"event_type": "unknown", "payload": {}}) is False


def test_local_day_uses_user_timezone_and_dst():
    utc_0330 = datetime(2026, 3, 8, 3, 30, tzinfo=timezone.utc)
    assert local_day(utc_0330, "America/New_York") == date(2026, 3, 7)
    utc_0630 = datetime(2026, 3, 8, 6, 30, tzinfo=timezone.utc)
    assert local_day(utc_0630, "America/New_York") == date(2026, 3, 8)
    utc_0730 = datetime(2026, 3, 8, 7, 30, tzinfo=timezone.utc)
    assert local_day(utc_0730, "America/New_York") == date(2026, 3, 8)
    assert local_day(utc_0730, "Asia/Kolkata") == date(2026, 3, 8)
    assert local_day(utc_0730, "Pacific/Kiritimati") == date(2026, 3, 8)


# ---------------------------------------------------------------------------
# Planner
# ---------------------------------------------------------------------------


def test_session_overlap_reschedule_and_completion():
    c = auth_client()
    _, _, _, topic = topic_for(c)
    base = datetime(2026, 12, 21, tzinfo=timezone.utc)

    def iso(hour, minute=0, day=21):
        return (base.replace(day=day, hour=hour, minute=minute)).isoformat()

    created = c.post(
        "/api/sessions",
        json={
            "title": "Study",
            "topic_id": topic["id"],
            "planned_start": iso(9),
            "planned_end": iso(10),
        },
    )
    assert created.status_code == 201, created.text
    session = created.json()

    overlap = c.post(
        "/api/sessions",
        json={"title": "Clash", "planned_start": iso(9, 30), "planned_end": iso(10, 30)},
    )
    assert overlap.status_code == 409

    midnight = c.post(
        "/api/sessions",
        json={"title": "Late", "planned_start": iso(23), "planned_end": iso(1, day=22)},
    )
    assert midnight.status_code == 201, midnight.text

    moved = c.patch(
        f"/api/sessions/{session['id']}",
        json={"planned_start": iso(11), "planned_end": iso(12)},
    )
    assert moved.status_code == 200, moved.text
    assert moved.json()["planned_start"].endswith("11:00:00")

    completed = c.post(f"/api/sessions/{session['id']}/complete")
    assert completed.status_code == 200
    assert completed.json()["status"] == "completed"
    c.post(f"/api/sessions/{session['id']}/complete")
    assert len(events_of(c, "session_completed")) == 1

    other = auth_client("other-session@example.com")
    assert other.get(f"/api/sessions/{session['id']}").status_code == 404
    assert other.patch(f"/api/sessions/{session['id']}", json={"title": "x"}).status_code == 404
    assert other.delete(f"/api/sessions/{session['id']}").status_code == 404


def test_session_timezone_normalization():
    c = auth_client("dst@example.com", tz="America/New_York")
    response = c.post(
        "/api/sessions",
        json={
            "title": "DST study",
            "planned_start": "2026-03-08T01:30:00",
            "planned_end": "2026-03-08T03:30:00",
        },
    )
    assert response.status_code == 201, response.text
    body = response.json()
    assert body["planned_start"] == "2026-03-08T06:30:00"
    assert body["planned_end"] == "2026-03-08T07:30:00"

    bad = c.post(
        "/api/sessions",
        json={
            "title": "Bad",
            "planned_start": "2026-03-08T10:00:00",
            "planned_end": "2026-03-08T09:00:00",
        },
    )
    assert bad.status_code == 422


# ---------------------------------------------------------------------------
# Assessments
# ---------------------------------------------------------------------------


def test_assessment_lifecycle_mistakes_mastery_and_review():
    c = auth_client("assess@example.com")
    _, _, _, topic = topic_for(c)
    assessment = assessment_for(c, topic["id"])
    questions = c.get(f"/api/assessments/{assessment['id']}").json()["questions"]
    assert "correct_answer" not in questions[0]

    started = c.post(f"/api/assessments/{assessment['id']}/start")
    assert started.status_code == 201, started.text
    attempt = started.json()
    assert attempt["status"] == "in_progress"
    assert attempt["expires_at"]

    answers = [("wrong", False), ("right", True), ("wrong", False)]
    for question, (choice, correct) in zip(questions, answers):
        response = c.post(
            f"/api/attempts/{attempt['id']}/answer",
            json={"question_id": question["id"], "selected_answer": choice},
        )
        assert response.status_code == 200, response.text
        assert response.json()["is_correct"] is correct

    submitted = c.post(f"/api/attempts/{attempt['id']}/submit")
    assert submitted.status_code == 200, submitted.text
    body = submitted.json()
    assert body["score"] == 33.33
    assert body["correct_count"] == 1
    assert body["mistakes_created"] == 2

    assert len(events_of(c, "quiz_submitted")) == 1
    mastery = c.get("/api/progress/mastery").json()
    assert len(mastery) == 1
    assert mastery[0]["mastery"] == pytest.approx(0.1)

    mistakes = c.get("/api/mistakes").json()
    assert len(mistakes) == 2
    assert {item["selected_answer"] for item in mistakes} == {"wrong"}

    after = c.post(
        f"/api/attempts/{attempt['id']}/answer",
        json={"question_id": questions[0]["id"], "selected_answer": "right"},
    )
    assert after.status_code == 409

    duplicate = c.post(f"/api/attempts/{attempt['id']}/submit")
    assert duplicate.json()["already_submitted"] is True
    assert len(c.get("/api/mistakes").json()) == 2
    assert len(events_of(c, "quiz_submitted")) == 1

    review = c.get(f"/api/attempts/{attempt['id']}/review")
    assert review.status_code == 200, review.text
    assert review.json()["score"] == 33.33
    assert len(review.json()["answers"]) == 3
    assert review.json()["answers"][0]["correct_answer"] == "right"

    other = auth_client("other-assess@example.com")
    assert other.get(f"/api/attempts/{attempt['id']}").status_code == 404
    assert other.get(f"/api/attempts/{attempt['id']}/review").status_code == 404
    assert other.post(f"/api/attempts/{attempt['id']}/submit").status_code == 404


def test_quiz_below_three_answers_does_not_count_for_streak():
    c = auth_client("shortquiz@example.com")
    _, _, _, topic = topic_for(c)
    assessment = assessment_for(c, topic["id"])
    question = c.get(f"/api/assessments/{assessment['id']}").json()["questions"][0]
    attempt = c.post(f"/api/assessments/{assessment['id']}/start").json()
    c.post(
        f"/api/attempts/{attempt['id']}/answer",
        json={"question_id": question["id"], "selected_answer": "wrong"},
    )
    result = c.post(f"/api/attempts/{attempt['id']}/submit").json()
    assert result["score"] == 0.0
    assert result["answer_count"] == 1
    assert events_of(c, "quiz_submitted") == []
    assert c.get("/api/progress/streak").json()["current"] == 0


def test_timer_expiry_and_illegal_transitions():
    c = auth_client("timer@example.com")
    assessment = assessment_for(c, time_limit=60)
    attempt = c.post(f"/api/assessments/{assessment['id']}/start").json()

    early = c.post(f"/api/attempts/{attempt['id']}/expire")
    assert early.status_code == 409

    with TestingSessionLocal() as db:
        row = db.get(Attempt, attempt["id"])
        row.expires_at = utcnow() - timedelta(seconds=1)
        db.commit()

    expired = c.post(f"/api/attempts/{attempt['id']}/expire")
    assert expired.status_code == 200, expired.text
    assert expired.json()["status"] == "submitted"
    assert c.post(f"/api/attempts/{attempt['id']}/expire").json()["already_submitted"] is True

    with TestingSessionLocal() as db:
        created = Attempt(
            assessment_id=assessment["id"],
            user_id=db.scalar(select(Attempt.user_id).where(Attempt.id == attempt["id"])),
            status="created",
            started_at=utcnow(),
        )
        db.add(created)
        db.commit()
        created_id = created.id

    question = c.get(f"/api/assessments/{assessment['id']}").json()["questions"][0]
    bad_answer = c.post(
        f"/api/attempts/{created_id}/answer",
        json={"question_id": question["id"], "selected_answer": "right"},
    )
    assert bad_answer.status_code == 409
    bad_submit = c.post(f"/api/attempts/{created_id}/submit")
    assert bad_submit.status_code == 409

    fresh = c.post(f"/api/assessments/{assessment['id']}/start").json()
    invalid_choice = c.post(
        f"/api/attempts/{fresh['id']}/answer",
        json={"question_id": question["id"], "selected_answer": "not-a-choice"},
    )
    assert invalid_choice.status_code == 422


def test_answer_unique_constraint_and_double_submit_under_parallel_requests():
    c = auth_client("parallel@example.com")
    assessment = assessment_for(c, count=3)
    questions = c.get(f"/api/assessments/{assessment['id']}").json()["questions"]
    attempt = c.post(f"/api/assessments/{assessment['id']}/start").json()
    for question in questions:
        response = c.post(
            f"/api/attempts/{attempt['id']}/answer",
            json={"question_id": question["id"], "selected_answer": "wrong"},
        )
        assert response.status_code == 200, response.text

    with TestingSessionLocal() as db:
        duplicate = Answer(
            attempt_id=attempt["id"],
            question_id=questions[0]["id"],
            user_id=db.scalar(select(Attempt.user_id).where(Attempt.id == attempt["id"])),
            selected_answer="right",
            is_correct=True,
        )
        db.add(duplicate)
        with pytest.raises(IntegrityError):
            db.commit()
        db.rollback()

    token = c.cookies.get("rowiee_token")

    def submit_once(_):
        client = TestClient(app)
        client.cookies.set("rowiee_token", token)
        return client.post(f"/api/attempts/{attempt['id']}/submit")

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(submit_once, range(2)))

    assert all(response.status_code == 200 for response in results), [
        response.text for response in results
    ]
    assert sorted(response.json()["already_submitted"] for response in results) == [False, True]
    assert len(c.get("/api/mistakes").json()) == 3
    assert len(events_of(c, "quiz_submitted")) == 1


# ---------------------------------------------------------------------------
# Mistakes and progress
# ---------------------------------------------------------------------------


def test_mistake_revision_event_and_mastery_bump_happen_once():
    c = auth_client("revise@example.com")
    _, _, _, topic = topic_for(c)
    assessment = assessment_for(c, topic["id"], count=3)
    questions = c.get(f"/api/assessments/{assessment['id']}").json()["questions"]
    attempt = c.post(f"/api/assessments/{assessment['id']}/start").json()
    for index, question in enumerate(questions):
        c.post(
            f"/api/attempts/{attempt['id']}/answer",
            json={
                "question_id": question["id"],
                "selected_answer": "wrong" if index == 0 else "right",
            },
        )
    c.post(f"/api/attempts/{attempt['id']}/submit")
    assert c.get("/api/progress/mastery").json()[0]["mastery"] == pytest.approx(0.2)

    mistake = c.get("/api/mistakes").json()[0]
    revised = c.patch(f"/api/mistakes/{mistake['id']}", json={"status": "revised"})
    assert revised.status_code == 200, revised.text
    assert revised.json()["status"] == "revised"
    assert c.get("/api/progress/mastery").json()[0]["mastery"] == pytest.approx(0.25)
    assert len(events_of(c, "mistake_revised")) == 1

    c.patch(f"/api/mistakes/{mistake['id']}", json={"status": "revised"})
    assert len(events_of(c, "mistake_revised")) == 1
    c.patch(f"/api/mistakes/{mistake['id']}", json={"status": "new"})
    c.patch(f"/api/mistakes/{mistake['id']}", json={"status": "revised"})
    assert len(events_of(c, "mistake_revised")) == 1
    assert c.get("/api/progress/mastery").json()[0]["mastery"] == pytest.approx(0.25)

    other = auth_client("other-mistake@example.com")
    assert other.get(f"/api/mistakes/{mistake['id']}").status_code == 404
    assert other.patch(f"/api/mistakes/{mistake['id']}", json={"status": "revised"}).status_code == 404


def test_mistake_explain_without_key_returns_setup_error(monkeypatch):
    monkeypatch.setattr(gemini, "configured", lambda: False)
    c = auth_client("explain@example.com")
    assessment = assessment_for(c, count=2)
    questions = c.get(f"/api/assessments/{assessment['id']}").json()["questions"]
    attempt = c.post(f"/api/assessments/{assessment['id']}/start").json()
    c.post(
        f"/api/attempts/{attempt['id']}/answer",
        json={"question_id": questions[0]["id"], "selected_answer": "wrong"},
    )
    c.post(f"/api/attempts/{attempt['id']}/submit")
    mistake = c.get("/api/mistakes").json()[0]
    response = c.post(f"/api/mistakes/{mistake['id']}/explain", json={"mode": "beginner"})
    assert response.status_code == 503
    assert response.json()["detail"]["code"] == "not_configured"


def test_progress_summary_recomputes_from_events_and_export_is_tenant_scoped():
    c = auth_client("progress@example.com")
    _, _, _, topic = topic_for(c, "My topic")
    session = c.post(
        "/api/sessions",
        json={
            "title": "Done",
            "topic_id": topic["id"],
            "planned_start": "2026-12-21T09:00:00Z",
            "planned_end": "2026-12-21T10:00:00Z",
        },
    ).json()
    c.post(f"/api/sessions/{session['id']}/complete")

    assessment = assessment_for(c, topic["id"])
    questions = c.get(f"/api/assessments/{assessment['id']}").json()["questions"]
    attempt = c.post(f"/api/assessments/{assessment['id']}/start").json()
    for question in questions:
        c.post(
            f"/api/attempts/{attempt['id']}/answer",
            json={"question_id": question["id"], "selected_answer": "right"},
        )
    c.post(f"/api/attempts/{attempt['id']}/submit")

    summary = c.get("/api/progress/summary").json()
    raw = events_of(c)
    assert summary["total_events"] == len(raw) == 2
    assert summary["sessions_completed"] == 1
    assert summary["quizzes_submitted"] == 1
    assert summary["streak"]["current"] == 1
    assert summary["average_mastery"] == pytest.approx(0.3)
    assert isinstance(summary["revision_suggestions"], list)

    other = auth_client("export-other@example.com")
    _, _, _, secret_topic = topic_for(other, "SECRET-OTHER-TOPIC")
    exported = c.get("/api/export")
    assert exported.status_code == 200, exported.text
    payload = exported.json()
    assert payload["user"]["email"] == "progress@example.com"
    assert "password_hash" not in payload["user"]
    assert any(row["name"] == "My topic" for row in payload["topics"])
    assert all(row["name"] != "SECRET-OTHER-TOPIC" for row in payload["topics"])
    assert secret_topic["id"] not in str(payload)


# ---------------------------------------------------------------------------
# Personal data
# ---------------------------------------------------------------------------


def test_notes_and_bookmarks_crud_and_isolation():
    c = auth_client("notes@example.com")
    _, _, _, topic = topic_for(c)

    note = c.post(
        "/api/notes",
        json={"title": "Hello", "content": "**markdown**", "topic_id": topic["id"]},
    )
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]
    updated = c.patch(
        f"/api/notes/{note_id}",
        json={"title": "Updated", "content": "new", "topic_id": topic["id"]},
    )
    assert updated.json()["title"] == "Updated"
    assert len(c.get("/api/notes").json()) == 1

    bookmark = c.post("/api/bookmarks", json={"label": "Key", "topic_id": topic["id"]})
    assert bookmark.status_code == 201, bookmark.text
    duplicate = c.post("/api/bookmarks", json={"label": "Again", "topic_id": topic["id"]})
    assert duplicate.status_code == 409
    bookmark_id = bookmark.json()["id"]
    assert c.patch(
        f"/api/bookmarks/{bookmark_id}",
        json={"label": "Renamed", "topic_id": topic["id"]},
    ).json()["label"] == "Renamed"
    assert len(c.get("/api/bookmarks").json()) == 1

    other = auth_client("other-notes@example.com")
    assert other.get(f"/api/notes/{note_id}").status_code == 404
    assert other.patch(f"/api/notes/{note_id}", json={"title": "x"}).status_code == 404
    assert other.delete(f"/api/notes/{note_id}").status_code == 404
    assert other.get(f"/api/bookmarks/{bookmark_id}").status_code == 404
    assert other.delete(f"/api/bookmarks/{bookmark_id}").status_code == 404

    assert c.delete(f"/api/notes/{note_id}").status_code == 200
    assert c.delete(f"/api/bookmarks/{bookmark_id}").status_code == 200
    assert c.get("/api/notes").json() == []
    assert c.get("/api/bookmarks").json() == []
