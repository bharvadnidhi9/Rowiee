from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.ai import _ai_http
from app.core.auth import get_current_user
from app.core.rate_limit import ai_rate_limiter
from app.db.session import get_db
from app.models.entities import Answer, ActivityEvent, Mistake, Question, TopicMastery, User, utcnow
from app.schemas.learning_dto import ExplainIn, MistakeOut, MistakeUpdate, TextOut
from app.services import gemini
from app.services.activity import record_event
from app.services.learning import mastery_after_revision

router = APIRouter(prefix="/api", tags=["mistakes"])


def _owned(db: Session, model, obj_id: str, user_id: str, label: str):
    row = db.get(model, obj_id)
    if row is None or getattr(row, "user_id", None) != user_id:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


def _mistake_out(db: Session, mistake: Mistake) -> MistakeOut:
    question = db.get(Question, mistake.question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")
    answer = db.scalar(
        select(Answer).where(
            Answer.attempt_id == mistake.attempt_id,
            Answer.question_id == mistake.question_id,
        )
    )
    return MistakeOut.model_validate(
        {
            **mistake.__dict__,
            "prompt": question.prompt,
            "choices": question.choices,
            "selected_answer": answer.selected_answer if answer else "",
            "correct_answer": question.correct_answer,
            "explanation": question.explanation,
        }
    )


def _revision_event_exists(db: Session, user_id: str, mistake_id: str) -> bool:
    rows = db.scalars(
        select(ActivityEvent).where(
            ActivityEvent.user_id == user_id,
            ActivityEvent.event_type == "mistake_revised",
        )
    ).all()
    return any((row.payload or {}).get("mistake_id") == mistake_id for row in rows)


@router.get("/mistakes", response_model=list[MistakeOut])
def list_mistakes(
    status: str | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Mistake).where(Mistake.user_id == user.id)
    if status:
        if status not in {"new", "revised"}:
            raise HTTPException(status_code=422, detail="status must be new or revised")
        query = query.where(Mistake.status == status)
    rows = db.scalars(query.order_by(Mistake.created_at.desc())).all()
    return [_mistake_out(db, row) for row in rows]


@router.get("/mistakes/{mistake_id}", response_model=MistakeOut)
def get_mistake(mistake_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _mistake_out(db, _owned(db, Mistake, mistake_id, user.id, "Mistake"))


@router.patch("/mistakes/{mistake_id}", response_model=MistakeOut)
def update_mistake(
    mistake_id: str,
    payload: MistakeUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    mistake = _owned(db, Mistake, mistake_id, user.id, "Mistake")
    previous = mistake.status
    mistake.status = payload.status
    if payload.status == "revised":
        mistake.revised_at = utcnow()
        if not _revision_event_exists(db, user.id, mistake.id):
            record_event(
                db,
                user_id=user.id,
                event_type="mistake_revised",
                topic_id=mistake.topic_id,
                payload={
                    "mistake_id": mistake.id,
                    "question_id": mistake.question_id,
                    "attempt_id": mistake.attempt_id,
                },
                tz_name=user.timezone,
            )
            if mistake.topic_id:
                mastery = db.scalar(
                    select(TopicMastery).where(
                        TopicMastery.user_id == user.id,
                        TopicMastery.topic_id == mistake.topic_id,
                    )
                )
                if mastery is None:
                    db.add(
                        TopicMastery(
                            user_id=user.id,
                            topic_id=mistake.topic_id,
                            mastery=mastery_after_revision(0.0),
                        )
                    )
                else:
                    mastery.mastery = mastery_after_revision(mastery.mastery)
    elif previous == "revised":
        mistake.revised_at = None
    db.commit()
    db.refresh(mistake)
    return _mistake_out(db, mistake)


@router.post("/mistakes/{mistake_id}/explain", response_model=TextOut)
def explain_mistake(
    mistake_id: str,
    payload: ExplainIn,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not gemini.configured():
        raise _ai_http(gemini.GeminiNotConfigured("not configured"))
    key = f"{user.id}:{request.url.path}"
    if not ai_rate_limiter.check(key, limit=30, window_seconds=60):
        raise HTTPException(status_code=429, detail="Too many AI requests. Please wait a moment.")
    mistake = _owned(db, Mistake, mistake_id, user.id, "Mistake")
    question = db.get(Question, mistake.question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")
    answer = db.scalar(
        select(Answer).where(
            Answer.attempt_id == mistake.attempt_id,
            Answer.question_id == mistake.question_id,
        )
    )
    prompt = (
        "A learner answered a question incorrectly. Explain the concept, show why the selected "
        "answer is wrong, and give a short revision tip.\n"
        f"Question: {question.prompt}\n"
        f"Learner answer: {answer.selected_answer if answer else ''}\n"
        f"Correct answer: {question.correct_answer}\n"
        f"Existing explanation: {question.explanation}"
    )
    try:
        text = gemini.generate_text(prompt, system=f"Teaching mode: {payload.mode}.")
    except gemini.GeminiError as exc:
        raise _ai_http(exc) from exc
    return TextOut(text=text)
