"""Daily learning plan and dashboard aggregation."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.time import is_due
from app.models.entities import (
    Assessment,
    AssessmentAttempt,
    Chapter,
    Challenge,
    LearningResource,
    RevisionSchedule,
    Subject,
    Topic,
    TopicMastery,
    Unit,
    User,
)
from app.schemas.dto import DashboardOut, MasteryOut, PlanItemOut, RevisionOut
from app.services.assessment import weak_topics
from app.services.ownership import all_user_topics


def _mastery_out(db: Session, user: User, topic: Topic) -> MasteryOut:
    mastery = db.scalar(
        select(TopicMastery).where(
            TopicMastery.user_id == user.id, TopicMastery.topic_id == topic.id
        )
    )
    due = db.scalar(
        select(RevisionSchedule).where(
            RevisionSchedule.user_id == user.id,
            RevisionSchedule.topic_id == topic.id,
            RevisionSchedule.completed_at.is_(None),
        )
    )
    score = 0.0
    evidence_count = 0
    if mastery:
        score = round(
            (mastery.recall_score + mastery.conceptual_score + mastery.application_score) / 3,
            2,
        )
        evidence_count = len(mastery.evidence)
    return MasteryOut(
        topic_id=topic.id,
        title=topic.title,
        score=score,
        evidence_count=evidence_count,
        needs_revision=is_due(due.due_at if due else None),
    )


def dashboard(db: Session, user: User, display_name: str) -> DashboardOut:
    topics = all_user_topics(db, user)
    mastery = [_mastery_out(db, user, topic) for topic in topics]

    plan: list[PlanItemOut] = []
    due_revisions = list(
        db.scalars(
            select(RevisionSchedule).where(
                RevisionSchedule.user_id == user.id,
                RevisionSchedule.completed_at.is_(None),
            )
        )
    )
    for revision in [item for item in due_revisions if is_due(item.due_at)]:
        topic = db.get(Topic, revision.topic_id)
        if topic:
            plan.append(
                PlanItemOut(
                    topic_id=topic.id,
                    title=topic.title,
                    action="Revise",
                    reason="Spaced repetition is due",
                )
            )
    for item in weak_topics(db, user):
        plan.append(
            PlanItemOut(
                topic_id=item["topic_id"],
                title=item["title"],
                action="Practice",
                reason=f"{item['mistake_count']} recorded mistake(s)",
            )
        )
    for topic in topics:
        if topic.status == "not_started" and len(plan) < 5:
            plan.append(
                PlanItemOut(
                    topic_id=topic.id,
                    title=topic.title,
                    action="Learn",
                    reason="Not started yet",
                )
            )
        if len(plan) >= 5:
            break

    subject_progress = []
    for subject in db.scalars(select(Subject).where(Subject.user_id == user.id)):
        topic_rows = list(
            db.execute(
                select(Topic)
                .join(Chapter, Topic.chapter_id == Chapter.id)
                .join(Unit, Chapter.unit_id == Unit.id)
                .where(Unit.subject_id == subject.id)
            ).scalars()
        )
        total = len(topic_rows)
        subject_progress.append(
            {
                "subject_id": subject.id,
                "name": subject.name,
                "total_topics": total,
                "mastered_topics": sum(1 for item in topic_rows if item.status == "mastered"),
            }
        )

    assessment_ids = set(
        db.scalars(select(Assessment.id).where(Assessment.user_id == user.id))
    )
    completed_ids = set(
        db.scalars(
            select(AssessmentAttempt.assessment_id).where(
                AssessmentAttempt.user_id == user.id,
                AssessmentAttempt.status == "completed",
            )
        )
    )
    challenge = db.scalar(
        select(Challenge).where(
            Challenge.user_id == user.id, Challenge.status == "accepted"
        )
    )
    revisions = list(
        db.scalars(
            select(RevisionSchedule).where(
                RevisionSchedule.user_id == user.id,
                RevisionSchedule.completed_at.is_(None),
            )
        )
    )
    return DashboardOut(
        greeting=f"Welcome back, {display_name}",
        plan=plan[:5],
        subject_progress=subject_progress,
        mastery=mastery,
        pending_assessments=len(assessment_ids - completed_ids),
        revisions=[RevisionOut.model_validate(revision) for revision in revisions[:10]],
        challenge=(
            {
                "id": challenge.id,
                "title": challenge.title,
                "deadline": challenge.deadline.isoformat(),
                "status": challenge.status,
            }
            if challenge
            else None
        ),
    )
