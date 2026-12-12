"""Blueprint-compatible /progress API contract over analytics services."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import (
    Chapter,
    LearningMistake,
    RevisionSchedule,
    Subject,
    Topic,
    TopicMastery,
    Unit,
    User,
)
from app.schemas.dto import DashboardOut, MasteryOut, RevisionOut, WeakTopicOut
from app.services.analytics import dashboard
from app.services.assessment import weak_topics
from app.services.auth import get_current_user

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/overview", response_model=DashboardOut)
def overview(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardOut:
    return dashboard(db, user, user.display_name)


@router.get("/subjects/{subject_id}", response_model=list[MasteryOut])
def subject_progress(
    subject_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[MasteryOut]:
    subject = db.get(Subject, subject_id)
    if subject is None or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Subject not found")
    topics = list(
        db.scalars(
            select(Topic)
            .join(Chapter, Topic.chapter_id == Chapter.id)
            .join(Unit, Chapter.unit_id == Unit.id)
            .where(Unit.subject_id == subject_id)
        )
    )
    result = []
    for topic in topics:
        mastery = db.scalar(
            select(TopicMastery).where(
                TopicMastery.user_id == user.id, TopicMastery.topic_id == topic.id
            )
        )
        score = 0.0
        evidence = 0
        if mastery:
            score = round(
                (mastery.recall_score + mastery.conceptual_score + mastery.application_score) / 3,
                2,
            )
            evidence = len(mastery.evidence)
        result.append(
            MasteryOut(
                topic_id=topic.id,
                title=topic.title,
                score=score,
                evidence_count=evidence,
                needs_revision=False,
            )
        )
    return result


@router.get("/weak-topics", response_model=list[WeakTopicOut])
def weak(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WeakTopicOut]:
    return [WeakTopicOut(**item) for item in weak_topics(db, user)]


@router.get("/revisions", response_model=list[RevisionOut])
def revisions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[RevisionOut]:
    rows = db.scalars(
        select(RevisionSchedule)
        .where(
            RevisionSchedule.user_id == user.id,
            RevisionSchedule.completed_at.is_(None),
        )
        .order_by(RevisionSchedule.due_at)
    )
    return [RevisionOut.model_validate(row) for row in rows]
