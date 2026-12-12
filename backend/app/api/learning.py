"""AI teacher lessons, chat sessions and mastery endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.time import is_due
from app.database.session import get_db
from app.models.entities import (
    LearningSession,
    Lesson,
    LearningResource,
    RevisionSchedule,
    User,
)
from app.schemas.dto import (
    ChatOut,
    ChatRequest,
    LessonOut,
    LessonRequest,
    MasteryOut,
    SessionOut,
)
from app.services.auth import get_current_user
from app.services.learning import (
    chat as chat_service,
    generate_lesson as generate_lesson_service,
    mastery_for,
    mastery_score,
)
from app.services.ownership import owned_topic as check_topic

router = APIRouter(prefix="/learning", tags=["learning"])


@router.post("/lessons", response_model=LessonOut, status_code=201)
def generate_lesson(
    payload: LessonRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Lesson:
    lesson, _provider, _model = generate_lesson_service(
        db, user, payload.topic_id, payload.style, payload.message
    )
    return lesson


@router.get("/lessons", response_model=list[LessonOut])
def list_lessons(
    topic_id: str | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Lesson]:
    query = select(Lesson).where(Lesson.user_id == user.id)
    if topic_id:
        query = query.where(Lesson.topic_id == topic_id)
    return list(db.scalars(query.order_by(Lesson.created_at.desc())))


@router.post("/chat", response_model=ChatOut)
def chat(
    payload: ChatRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChatOut:
    session, reply, provider, model = chat_service(
        db, user, payload.message, payload.topic_id, payload.session_id
    )
    return ChatOut(session_id=session.id, reply=reply, provider=provider, model=model)


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[LearningSession]:
    return list(
        db.scalars(
            select(LearningSession)
            .where(LearningSession.user_id == user.id)
            .order_by(LearningSession.created_at.desc())
            .limit(50)
        )
    )


@router.get("/topics/{topic_id}/mastery", response_model=MasteryOut)
def get_mastery(
    topic_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MasteryOut:
    topic = check_topic(db, user, topic_id)
    mastery = mastery_for(db, user, topic_id)
    due = db.scalar(
        select(RevisionSchedule).where(
            RevisionSchedule.user_id == user.id,
            RevisionSchedule.topic_id == topic_id,
            RevisionSchedule.completed_at.is_(None),
        )
    )
    return MasteryOut(
        topic_id=topic_id,
        title=topic.title,
        score=mastery_score(mastery),
        evidence_count=len(mastery.evidence),
        needs_revision=is_due(due.due_at if due else None),
    )


@router.get("/topics/{topic_id}/resources")
def list_resources(
    topic_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    check_topic(db, user, topic_id)
    rows = db.scalars(
        select(LearningResource).where(LearningResource.topic_id == topic_id)
    )
    return [
        {
            "id": row.id,
            "title": row.title,
            "url": row.url,
            "resource_type": row.resource_type,
            "source": row.source,
            "is_supplementary": row.is_supplementary,
        }
        for row in rows
    ]
