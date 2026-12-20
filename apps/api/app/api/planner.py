from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.entities import StudySession, Topic, User, utcnow
from app.schemas.learning_dto import SessionIn, SessionOut, SessionUpdate
from app.services.activity import record_event
from app.services.learning import normalize_window, overlaps, to_utc_naive

router = APIRouter(prefix="/api", tags=["planner"])


def _owned(db: Session, model, obj_id: str, user_id: str, label: str):
    row = db.get(model, obj_id)
    if row is None or getattr(row, "user_id", None) != user_id:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


def _check_topic(db: Session, topic_id: str | None, user_id: str) -> None:
    if topic_id:
        _owned(db, Topic, topic_id, user_id, "Topic")


def _assert_free(db: Session, user_id: str, start: datetime, end: datetime, exclude_id: str | None = None) -> None:
    rows = db.scalars(
        select(StudySession).where(
            StudySession.user_id == user_id,
            StudySession.status == "planned",
        )
    ).all()
    for row in rows:
        if exclude_id and row.id == exclude_id:
            continue
        if overlaps(row.planned_start, row.planned_end, start, end):
            raise HTTPException(
                status_code=409,
                detail="This session overlaps an existing planned session.",
            )


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(StudySession).where(StudySession.user_id == user.id)
    if start is not None:
        start_utc = to_utc_naive(start, user.timezone)
        query = query.where(StudySession.planned_end > start_utc)
    if end is not None:
        end_utc = to_utc_naive(end, user.timezone)
        query = query.where(StudySession.planned_start < end_utc)
    return db.scalars(query.order_by(StudySession.planned_start)).all()


@router.post("/sessions", response_model=SessionOut, status_code=status.HTTP_201_CREATED)
def create_session(payload: SessionIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _check_topic(db, payload.topic_id, user.id)
    try:
        start, end = normalize_window(payload.planned_start, payload.planned_end, user.timezone)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    _assert_free(db, user.id, start, end)
    row = StudySession(
        user_id=user.id,
        topic_id=payload.topic_id,
        title=payload.title,
        planned_start=start,
        planned_end=end,
        status="planned",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/sessions/{session_id}", response_model=SessionOut)
def get_session(session_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _owned(db, StudySession, session_id, user.id, "Session")


@router.patch("/sessions/{session_id}", response_model=SessionOut)
def update_session(
    session_id: str,
    payload: SessionUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    row = _owned(db, StudySession, session_id, user.id, "Session")
    if payload.topic_id is not None:
        _check_topic(db, payload.topic_id, user.id)
        row.topic_id = payload.topic_id
    if payload.title is not None:
        if not payload.title.strip():
            raise HTTPException(status_code=422, detail="title must not be empty")
        row.title = payload.title.strip()
    if payload.status == "completed":
        return complete_session(session_id, db, user)
    if payload.status is not None:
        if payload.status not in {"planned", "cancelled"}:
            raise HTTPException(status_code=422, detail="unsupported status")
        row.status = payload.status
    start = row.planned_start
    end = row.planned_end
    if payload.planned_start is not None or payload.planned_end is not None:
        try:
            start, end = normalize_window(
                payload.planned_start or start,
                payload.planned_end or end,
                user.timezone,
            )
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        row.planned_start, row.planned_end = start, end
    if row.status == "planned":
        _assert_free(db, user.id, start, end, exclude_id=row.id)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/sessions/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _owned(db, StudySession, session_id, user.id, "Session")
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.post("/sessions/{session_id}/complete", response_model=SessionOut)
def complete_session(session_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _owned(db, StudySession, session_id, user.id, "Session")
    if row.status != "completed":
        row.status = "completed"
        row.completed_at = utcnow()
        record_event(
            db,
            user_id=user.id,
            event_type="session_completed",
            topic_id=row.topic_id,
            payload={"session_id": row.id, "title": row.title},
            tz_name=user.timezone,
        )
        db.commit()
        db.refresh(row)
    return row
