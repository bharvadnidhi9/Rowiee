"""Assessment generation, attempt submission and weak-topic analysis."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Assessment, AssessmentAttempt, Question, User
from app.schemas.dto import (
    AnswerFeedbackOut,
    AssessmentGenerateRequest,
    AssessmentOut,
    AttemptOut,
    AttemptSubmitRequest,
    QuestionOut,
    WeakTopicOut,
)
from app.services.assessment import generate_assessment, submit_attempt, weak_topics
from app.services.auth import get_current_user

router = APIRouter(prefix="/assessments", tags=["assessments"])


@router.post("/generate", response_model=AssessmentOut, status_code=201)
def generate(
    payload: AssessmentGenerateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AssessmentOut:
    assessment = generate_assessment(
        db,
        user,
        payload.topic_id,
        payload.subject_id,
        payload.level,
        payload.count,
        payload.time_limit_minutes,
    )
    questions = list(
        db.scalars(select(Question).where(Question.assessment_id == assessment.id))
    )
    return AssessmentOut(
        id=assessment.id,
        title=assessment.title,
        level=assessment.level,
        time_limit_minutes=assessment.time_limit_minutes,
        questions=[QuestionOut.model_validate(question) for question in questions],
    )


@router.get("", response_model=list[AssessmentOut])
def list_assessments(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssessmentOut]:
    assessments = list(
        db.scalars(
            select(Assessment)
            .where(Assessment.user_id == user.id)
            .order_by(Assessment.created_at.desc())
        )
    )
    result = []
    for assessment in assessments:
        questions = list(
            db.scalars(select(Question).where(Question.assessment_id == assessment.id))
        )
        result.append(
            AssessmentOut(
                id=assessment.id,
                title=assessment.title,
                level=assessment.level,
                time_limit_minutes=assessment.time_limit_minutes,
                questions=[QuestionOut.model_validate(q) for q in questions],
            )
        )
    return result


@router.post("/{assessment_id}/attempts", response_model=AttemptOut, status_code=201)
def submit(
    assessment_id: str,
    payload: AttemptSubmitRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AttemptOut:
    attempt, feedback, weak = submit_attempt(
        db,
        user,
        assessment_id,
        [(item.question_id, item.response, item.time_seconds) for item in payload.answers],
    )
    return AttemptOut(
        id=attempt.id,
        assessment_id=attempt.assessment_id,
        total_score=attempt.total_score,
        max_score=attempt.max_score,
        status=attempt.status,
        feedback=[AnswerFeedbackOut(**item) for item in feedback],
        weak_topics=weak,
    )


@router.get("/attempts", response_model=list[AttemptOut])
def list_attempts(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AttemptOut]:
    attempts = list(
        db.scalars(
            select(AssessmentAttempt)
            .where(AssessmentAttempt.user_id == user.id)
            .order_by(AssessmentAttempt.completed_at.desc())
        )
    )
    result = []
    for attempt in attempts:
        from app.models.entities import Answer

        answers = list(
            db.scalars(select(Answer).where(Answer.attempt_id == attempt.id))
        )
        result.append(
            AttemptOut(
                id=attempt.id,
                assessment_id=attempt.assessment_id,
                total_score=attempt.total_score,
                max_score=attempt.max_score,
                status=attempt.status,
                feedback=[AnswerFeedbackOut.model_validate(a) for a in answers],
                weak_topics=[],
            )
        )
    return result


@router.get("/weak-topics", response_model=list[WeakTopicOut])
def get_weak_topics(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WeakTopicOut]:
    return [WeakTopicOut(**item) for item in weak_topics(db, user)]
