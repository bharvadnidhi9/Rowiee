from __future__ import annotations

import threading
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.entities import (
    Answer,
    Assessment,
    Attempt,
    Mistake,
    Question,
    Topic,
    TopicMastery,
    User,
    utcnow,
)
from app.schemas.learning_dto import (
    AnswerIn,
    AnswerOut,
    AssessmentDetailOut,
    AssessmentIn,
    AssessmentOut,
    AssessmentQuestionOut,
    AttemptOut,
    ReviewAnswerOut,
    ReviewOut,
    SubmitIn,
    SubmitOut,
)
from app.services.activity import record_event
from app.services.learning import mastery_after_quiz, score_percent

router = APIRouter(prefix="/api", tags=["assessments"])

# A single-process mutex makes double-submit idempotent. Multi-worker deployments
# should replace it with a database advisory lock or Redis lock (documented limitation).
_submit_mutex = threading.Lock()


def _owned(db: Session, model, obj_id: str, user_id: str, label: str):
    row = db.get(model, obj_id)
    if row is None or getattr(row, "user_id", None) != user_id:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


def _assessment_out(db: Session, assessment: Assessment) -> AssessmentOut:
    count = db.scalar(
        select(func.count(Question.id)).where(Question.assessment_id == assessment.id)
    )
    return AssessmentOut.model_validate(
        {**assessment.__dict__, "question_count": int(count or 0)}
    )


def _attempt_out(db: Session, attempt: Attempt) -> AttemptOut:
    count = db.scalar(
        select(func.count(Answer.id)).where(Answer.attempt_id == attempt.id)
    )
    return AttemptOut.model_validate({**attempt.__dict__, "answer_count": int(count or 0)})


def _attempt_for_user(db: Session, attempt_id: str, user_id: str) -> Attempt:
    attempt = _owned(db, Attempt, attempt_id, user_id, "Attempt")
    assessment = db.get(Assessment, attempt.assessment_id)
    if assessment is None or assessment.user_id != user_id:
        raise HTTPException(status_code=404, detail="Attempt not found")
    return attempt


def _submit_locked(
    db: Session,
    attempt: Attempt,
    user: User,
    reason: str,
    retry: int = 0,
) -> SubmitOut:
    # End any read transaction started during authentication so a concurrent
    # submit's commit is visible before we decide whether this is a duplicate.
    db.rollback()
    locked = db.scalar(
        select(Attempt).where(Attempt.id == attempt.id).with_for_update()
    )
    if locked is not None:
        attempt = locked
    assessment = db.get(Assessment, attempt.assessment_id)
    assert assessment is not None
    questions = list(
        db.scalars(
            select(Question)
            .where(Question.assessment_id == assessment.id)
            .order_by(Question.position)
        ).all()
    )
    answers = list(
        db.scalars(select(Answer).where(Answer.attempt_id == attempt.id)).all()
    )
    total = len(questions)
    correct = sum(1 for answer in answers if answer.is_correct is True)
    answer_count = len(answers)
    score = score_percent(correct, total)

    if attempt.status == "submitted":
        return SubmitOut(
            id=attempt.id,
            assessment_id=attempt.assessment_id,
            status=attempt.status,
            score=float(attempt.score or 0.0),
            correct_count=correct,
            total_questions=total,
            answer_count=answer_count,
            mistakes_created=0,
            already_submitted=True,
        )

    attempt.status = "submitted"
    attempt.score = score
    attempt.submitted_at = utcnow()

    mistakes_created = 0
    for answer in answers:
        if answer.is_correct is not False:
            continue
        exists = db.scalar(
            select(Mistake.id).where(
                Mistake.attempt_id == attempt.id,
                Mistake.question_id == answer.question_id,
            )
        )
        if exists:
            continue
        db.add(
            Mistake(
                user_id=user.id,
                question_id=answer.question_id,
                attempt_id=attempt.id,
                topic_id=assessment.topic_id,
                status="new",
            )
        )
        mistakes_created += 1

    if assessment.topic_id:
        mastery = db.scalar(
            select(TopicMastery).where(
                TopicMastery.user_id == user.id,
                TopicMastery.topic_id == assessment.topic_id,
            )
        )
        score_fraction = correct / total if total else 0.0
        if mastery is None:
            mastery = TopicMastery(
                user_id=user.id,
                topic_id=assessment.topic_id,
                mastery=mastery_after_quiz(0.0, score_fraction),
            )
            db.add(mastery)
        else:
            mastery.mastery = mastery_after_quiz(mastery.mastery, score_fraction)

    if answer_count >= 3:
        record_event(
            db,
            user_id=user.id,
            event_type="quiz_submitted",
            topic_id=assessment.topic_id,
            payload={
                "attempt_id": attempt.id,
                "assessment_id": assessment.id,
                "score": score,
                "answer_count": answer_count,
                "correct_count": correct,
                "reason": reason,
            },
            tz_name=user.timezone,
        )

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        if retry >= 1:
            raise HTTPException(status_code=409, detail="Concurrent submit conflict") from exc
        reloaded = db.get(Attempt, attempt.id)
        if reloaded is None:
            raise
        return _submit_locked(db, reloaded, user, reason, retry=retry + 1)
    db.refresh(attempt)
    return SubmitOut(
        id=attempt.id,
        assessment_id=attempt.assessment_id,
        status=attempt.status,
        score=float(attempt.score if attempt.score is not None else score),
        correct_count=correct,
        total_questions=total,
        answer_count=answer_count,
        mistakes_created=mistakes_created,
        already_submitted=False,
    )


@router.get("/assessments", response_model=list[AssessmentOut])
def list_assessments(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(Assessment)
        .where(Assessment.user_id == user.id)
        .order_by(Assessment.created_at.desc())
    ).all()
    return [_assessment_out(db, row) for row in rows]


@router.post("/assessments", response_model=AssessmentOut, status_code=status.HTTP_201_CREATED)
def create_assessment(payload: AssessmentIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if payload.topic_id:
        _owned(db, Topic, payload.topic_id, user.id, "Topic")
    assessment = Assessment(
        user_id=user.id,
        topic_id=payload.topic_id,
        title=payload.title.strip() or "Quiz",
        kind="quiz",
        time_limit_seconds=payload.time_limit_seconds,
    )
    db.add(assessment)
    db.flush()
    for index, question in enumerate(payload.questions):
        db.add(
            Question(
                assessment_id=assessment.id,
                user_id=user.id,
                prompt=question.prompt.strip(),
                choices=question.choices,
                correct_answer=question.correct_answer,
                explanation=question.explanation,
                position=index,
            )
        )
    db.commit()
    db.refresh(assessment)
    return _assessment_out(db, assessment)


@router.get("/assessments/{assessment_id}", response_model=AssessmentDetailOut)
def get_assessment(assessment_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    assessment = _owned(db, Assessment, assessment_id, user.id, "Assessment")
    questions = list(
        db.scalars(
            select(Question)
            .where(Question.assessment_id == assessment.id)
            .order_by(Question.position)
        ).all()
    )
    out = _assessment_out(db, assessment)
    return AssessmentDetailOut(
        **out.model_dump(),
        questions=[AssessmentQuestionOut.model_validate(q) for q in questions],
    )


@router.delete("/assessments/{assessment_id}")
def delete_assessment(assessment_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    assessment = _owned(db, Assessment, assessment_id, user.id, "Assessment")
    db.delete(assessment)
    db.commit()
    return {"ok": True}


@router.post("/assessments/{assessment_id}/start", response_model=AttemptOut, status_code=status.HTTP_201_CREATED)
def start_assessment(assessment_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    assessment = _owned(db, Assessment, assessment_id, user.id, "Assessment")
    now = utcnow()
    attempt = Attempt(
        assessment_id=assessment.id,
        user_id=user.id,
        status="created",
        started_at=now,
        expires_at=now + timedelta(seconds=assessment.time_limit_seconds),
    )
    db.add(attempt)
    db.flush()
    # Legal state transition: created -> in_progress.
    attempt.status = "in_progress"
    db.commit()
    db.refresh(attempt)
    return _attempt_out(db, attempt)


@router.get("/attempts/{attempt_id}", response_model=AttemptOut)
def get_attempt(attempt_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _attempt_out(db, _attempt_for_user(db, attempt_id, user.id))


@router.post("/attempts/{attempt_id}/answer", response_model=AnswerOut)
def answer_question(
    attempt_id: str,
    payload: AnswerIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    attempt = _attempt_for_user(db, attempt_id, user.id)
    if attempt.status == "submitted":
        raise HTTPException(status_code=409, detail="Attempt already submitted")
    if attempt.status != "in_progress":
        raise HTTPException(status_code=409, detail="Attempt is not in progress")

    question = _owned(db, Question, payload.question_id, user.id, "Question")
    if question.assessment_id != attempt.assessment_id:
        raise HTTPException(status_code=404, detail="Question not found")
    if payload.selected_answer not in question.choices:
        raise HTTPException(status_code=422, detail="selected_answer must be one of the choices")

    answer = db.scalar(
        select(Answer).where(
            Answer.attempt_id == attempt.id,
            Answer.question_id == question.id,
        )
    )
    if answer is None:
        answer = Answer(
            attempt_id=attempt.id,
            question_id=question.id,
            user_id=user.id,
        )
        db.add(answer)
    answer.selected_answer = payload.selected_answer
    answer.is_correct = payload.selected_answer == question.correct_answer
    db.commit()
    db.refresh(answer)
    return AnswerOut.model_validate(answer)


@router.post("/attempts/{attempt_id}/submit", response_model=SubmitOut)
def submit_attempt(
    attempt_id: str,
    payload: SubmitIn | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    attempt = _attempt_for_user(db, attempt_id, user.id)
    if attempt.status == "created":
        raise HTTPException(status_code=409, detail="Attempt has not started")
    with _submit_mutex:
        return _submit_locked(db, attempt, user, (payload.reason if payload else "manual"))


@router.post("/attempts/{attempt_id}/expire", response_model=SubmitOut)
def expire_attempt(attempt_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    attempt = _attempt_for_user(db, attempt_id, user.id)
    if attempt.status == "submitted":
        return _submit_locked(db, attempt, user, "expiry")
    if attempt.status != "in_progress":
        raise HTTPException(status_code=409, detail="Attempt is not in progress")
    if attempt.expires_at is None or utcnow() < attempt.expires_at:
        raise HTTPException(status_code=409, detail="Timer has not expired")
    with _submit_mutex:
        return _submit_locked(db, attempt, user, "expiry")


@router.get("/attempts/{attempt_id}/review", response_model=ReviewOut)
def review_attempt(attempt_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    attempt = _attempt_for_user(db, attempt_id, user.id)
    if attempt.status != "submitted":
        raise HTTPException(status_code=409, detail="Attempt is not submitted")
    questions = list(
        db.scalars(
            select(Question)
            .where(Question.assessment_id == attempt.assessment_id)
            .order_by(Question.position)
        ).all()
    )
    answers = {
        answer.question_id: answer
        for answer in db.scalars(select(Answer).where(Answer.attempt_id == attempt.id)).all()
    }
    items: list[ReviewAnswerOut] = []
    correct_count = 0
    for question in questions:
        answer = answers.get(question.id)
        selected = answer.selected_answer if answer else ""
        is_correct = bool(answer and answer.is_correct is True)
        correct_count += int(is_correct)
        items.append(
            ReviewAnswerOut(
                question_id=question.id,
                prompt=question.prompt,
                choices=question.choices,
                selected_answer=selected,
                correct_answer=question.correct_answer,
                is_correct=is_correct,
                explanation=question.explanation,
            )
        )
    return ReviewOut(
        attempt_id=attempt.id,
        score=float(attempt.score or 0.0),
        correct_count=correct_count,
        total_questions=len(questions),
        answers=items,
    )
