"""Authorization helpers for topic-owned resources."""

from __future__ import annotations

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import Chapter, Subject, Topic, Unit, User


def owned_topic(db: Session, user: User, topic_id: str) -> Topic:
    topic = db.get(Topic, topic_id)
    if topic is None:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.get(Chapter, topic.chapter_id)
    unit = db.get(Unit, chapter.unit_id) if chapter else None
    subject = db.get(Subject, unit.subject_id) if unit else None
    if subject is None or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Topic not found")
    return topic


def all_user_topics(db: Session, user: User) -> list[Topic]:
    return list(
        db.scalars(
            select(Topic)
            .join(Chapter, Topic.chapter_id == Chapter.id)
            .join(Unit, Chapter.unit_id == Unit.id)
            .join(Subject, Unit.subject_id == Subject.id)
            .where(Subject.user_id == user.id)
        )
    )
