"""Lesson generation, conversational teaching and mastery records."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.schemas import ChatReply, LessonContent
from app.ai.service import AIServiceError, generate_structured
from app.models.entities import (
    LearningSession,
    Lesson,
    RevisionSchedule,
    Topic,
    TopicMastery,
    User,
)
from app.services.ownership import owned_topic

REVISION_INTERVALS = (1, 3, 7, 14, 30)


def mastery_for(db: Session, user: User, topic_id: str) -> TopicMastery:
    mastery = db.scalar(
        select(TopicMastery).where(
            TopicMastery.user_id == user.id, TopicMastery.topic_id == topic_id
        )
    )
    if mastery is None:
        mastery = TopicMastery(user_id=user.id, topic_id=topic_id)
        db.add(mastery)
        db.commit()
        db.refresh(mastery)
    return mastery


def mastery_score(mastery: TopicMastery) -> float:
    """Defined calculation: mean of recall, conceptual and application evidence."""
    return round(
        (mastery.recall_score + mastery.conceptual_score + mastery.application_score) / 3,
        2,
    )


def schedule_revision(db: Session, user: User, topic_id: str, successful: bool) -> RevisionSchedule:
    existing = db.scalar(
        select(RevisionSchedule).where(
            RevisionSchedule.user_id == user.id,
            RevisionSchedule.topic_id == topic_id,
            RevisionSchedule.completed_at.is_(None),
        )
    )
    if existing is None:
        existing = RevisionSchedule(user_id=user.id, topic_id=topic_id)
        db.add(existing)
    existing.stage = max(0, existing.stage) if successful else 0
    interval = REVISION_INTERVALS[min(existing.stage, len(REVISION_INTERVALS) - 1)]
    existing.interval_days = interval
    existing.due_at = datetime.now(timezone.utc) + timedelta(days=interval)
    if successful:
        existing.stage += 1
    db.commit()
    db.refresh(existing)
    return existing


def generate_lesson(
    db: Session, user: User, topic_id: str, style: str, message: str | None
) -> tuple[Lesson, str, str]:
    topic = owned_topic(db, user, topic_id)
    mastery = mastery_for(db, user, topic_id)
    try:
        content, result = generate_structured(
            db,
            "teaching",
            LessonContent,
            {
                "title": topic.title,
                "description": topic.description,
                "style": style,
                "learner_message": message or "",
                "current_score": mastery_score(mastery),
            },
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    lesson = Lesson(
        user_id=user.id,
        topic_id=topic_id,
        title=content.title,
        content=content.model_dump(),
        provider=result.provider,
        model=result.model,
    )
    db.add(lesson)
    db.flush()
    db.add(
        LearningSession(
            user_id=user.id,
            topic_id=topic_id,
            lesson_id=lesson.id,
            transcript=[
                {"role": "teacher", "content": content.model_dump()},
                *([{"role": "learner", "content": message}] if message else []),
            ],
            provider=result.provider,
        )
    )
    topic.status = "in_progress"
    schedule_revision(db, user, topic_id, successful=False)
    db.commit()
    db.refresh(lesson)
    return lesson, result.provider, result.model


def chat(
    db: Session, user: User, message: str, topic_id: str | None, session_id: str | None
) -> tuple[LearningSession, str, str, str]:
    session = db.get(LearningSession, session_id) if session_id else None
    if session is not None and session.user_id != user.id:
        raise HTTPException(status_code=404, detail="Session not found")
    if session is None:
        if topic_id:
            topic = owned_topic(db, user, topic_id)
        else:
            from app.services.ownership import all_user_topics

            topics = all_user_topics(db, user)
            if not topics:
                raise HTTPException(status_code=400, detail="Create a subject and syllabus first")
            topic = topics[0]
        session = LearningSession(
            user_id=user.id,
            topic_id=topic.id,
            transcript=[],
            provider="pending",
        )
        db.add(session)
        db.flush()
    else:
        topic = owned_topic(db, user, session.topic_id)

    recent = session.transcript[-6:]
    try:
        reply, result = generate_structured(
            db,
            "chat",
            ChatReply,
            {
                "topic": topic.title,
                "message": message,
                "recent": recent,
            },
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    session.transcript = [
        *session.transcript,
        {"role": "learner", "content": message},
        {"role": "teacher", "content": reply.reply},
    ]
    session.provider = result.provider
    db.commit()
    db.refresh(session)
    return session, reply.reply, result.provider, result.model
