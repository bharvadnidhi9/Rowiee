"""Challenge of the Week endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Challenge, ChallengeEvaluation, ChallengeTask, User
from app.schemas.dto import (
    ChallengeEvaluationOut,
    ChallengeOut,
    ChallengeSubmitRequest,
    ChallengeTaskOut,
)
from app.services.auth import get_current_user
from app.services.challenge import (
    accept as accept_challenge,
    complete_task as complete_challenge_task,
    generate_challenge,
    owned_challenge,
    submit as submit_challenge,
)

router = APIRouter(prefix="/challenges", tags=["challenges"])


def _to_out(challenge: Challenge, db: Session) -> ChallengeOut:
    tasks = list(
        db.scalars(
            select(ChallengeTask)
            .where(ChallengeTask.challenge_id == challenge.id)
            .order_by(ChallengeTask.position)
        )
    )
    return ChallengeOut(
        id=challenge.id,
        title=challenge.title,
        description=challenge.description,
        difficulty=challenge.difficulty,
        objectives=challenge.objectives,
        estimated_minutes=challenge.estimated_minutes,
        deadline=challenge.deadline,
        status=challenge.status,
        tasks=[ChallengeTaskOut.model_validate(task) for task in tasks],
    )


@router.post("/generate", response_model=ChallengeOut, status_code=201)
def generate(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChallengeOut:
    return _to_out(generate_challenge(db, user), db)


@router.get("", response_model=list[ChallengeOut])
def list_challenges(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ChallengeOut]:
    challenges = list(
        db.scalars(
            select(Challenge)
            .where(Challenge.user_id == user.id)
            .order_by(Challenge.created_at.desc())
        )
    )
    return [_to_out(challenge, db) for challenge in challenges]


@router.get("/{challenge_id}", response_model=ChallengeOut)
def get_challenge(
    challenge_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChallengeOut:
    return _to_out(owned_challenge(db, user, challenge_id), db)


@router.post("/{challenge_id}/accept", response_model=ChallengeOut)
def accept(
    challenge_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChallengeOut:
    return _to_out(accept_challenge(db, user, challenge_id), db)


@router.post("/{challenge_id}/tasks/{task_id}/complete", response_model=ChallengeTaskOut)
def complete_task(
    challenge_id: str,
    task_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChallengeTaskOut:
    return ChallengeTaskOut.model_validate(
        complete_challenge_task(db, user, challenge_id, task_id)
    )


@router.post("/{challenge_id}/submit", response_model=ChallengeEvaluationOut)
def submit(
    challenge_id: str,
    payload: ChallengeSubmitRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChallengeEvaluationOut:
    evaluation: ChallengeEvaluation = submit_challenge(db, user, challenge_id, payload.content)
    return ChallengeEvaluationOut.model_validate(evaluation)
