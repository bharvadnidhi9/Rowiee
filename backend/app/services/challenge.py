"""Weekly challenge generation, tracking and evaluation."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.schemas import ChallengeSpec, EvaluationSpec
from app.ai.service import AIServiceError, generate_structured
from app.models.entities import (
    Challenge,
    ChallengeEvaluation,
    ChallengeSubmission,
    ChallengeTask,
    User,
)
from app.services.assessment import weak_topics
from app.services.ownership import all_user_topics


def generate_challenge(db: Session, user: User) -> Challenge:
    topics = all_user_topics(db, user)
    if not topics:
        raise HTTPException(status_code=400, detail="Create learning content first")
    focus = [item["title"] for item in weak_topics(db, user)[:3]] or [
        topic.title for topic in topics[:3]
    ]
    try:
        spec, _result = generate_structured(
            db,
            "challenge",
            ChallengeSpec,
            {"focus_topics": focus, "week": datetime.now(timezone.utc).date().isoformat()},
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    challenge = Challenge(
        user_id=user.id,
        title=spec.title,
        description=spec.description,
        difficulty="adaptive",
        objectives=spec.objectives,
        estimated_minutes=45,
        deadline=datetime.now(timezone.utc) + timedelta(days=7),
        status="proposed",
    )
    db.add(challenge)
    db.flush()
    for position, title in enumerate(spec.tasks):
        db.add(
            ChallengeTask(
                challenge_id=challenge.id,
                title=title,
                description="",
                position=position,
            )
        )
    db.commit()
    db.refresh(challenge)
    return challenge


def owned_challenge(db: Session, user: User, challenge_id: str) -> Challenge:
    challenge = db.get(Challenge, challenge_id)
    if challenge is None or challenge.user_id != user.id:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return challenge


def accept(db: Session, user: User, challenge_id: str) -> Challenge:
    challenge = owned_challenge(db, user, challenge_id)
    if challenge.status != "proposed":
        raise HTTPException(status_code=400, detail="Challenge is not awaiting acceptance")
    challenge.status = "accepted"
    db.commit()
    db.refresh(challenge)
    return challenge


def complete_task(db: Session, user: User, challenge_id: str, task_id: str) -> ChallengeTask:
    challenge = owned_challenge(db, user, challenge_id)
    if challenge.status != "accepted":
        raise HTTPException(status_code=400, detail="Accept the challenge first")
    task = db.get(ChallengeTask, task_id)
    if task is None or task.challenge_id != challenge.id:
        raise HTTPException(status_code=404, detail="Task not found")
    task.is_complete = True
    db.commit()
    db.refresh(task)
    return task


def submit(db: Session, user: User, challenge_id: str, content: str) -> ChallengeEvaluation:
    challenge = owned_challenge(db, user, challenge_id)
    if challenge.status != "accepted":
        raise HTTPException(status_code=400, detail="Accept the challenge first")
    tasks = list(
        db.scalars(select(ChallengeTask).where(ChallengeTask.challenge_id == challenge.id))
    )
    if tasks and not all(task.is_complete for task in tasks):
        raise HTTPException(status_code=400, detail="Complete all tasks before submitting")

    submission = ChallengeSubmission(
        challenge_id=challenge.id, user_id=user.id, content=content
    )
    db.add(submission)
    db.flush()
    try:
        evaluation, _result = generate_structured(
            db,
            "evaluation",
            EvaluationSpec,
            {
                "objectives": challenge.objectives,
                "tasks": [task.title for task in tasks],
                "submission": content,
            },
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    record = ChallengeEvaluation(
        submission_id=submission.id,
        score=evaluation.score,
        max_score=100,
        feedback=f"Estimated evaluation: {evaluation.feedback}",
        evaluation_type="estimated",
    )
    db.add(record)
    challenge.status = "completed"
    db.commit()
    db.refresh(record)
    return record
