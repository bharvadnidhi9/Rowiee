"""Blueprint-compatible /teacher API contract over the learning services."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import LearningSession, User
from app.schemas.dto import ChatOut, SessionOut
from app.services.auth import get_current_user
from app.services.learning import chat as chat_service
from app.services.ownership import all_user_topics, owned_topic

router = APIRouter(prefix="/teacher", tags=["teacher"])


class SessionCreate(BaseModel):
    topic_id: str | None = None


class MessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


def _owned_session(db: Session, user: User, session_id: str) -> LearningSession:
    session = db.get(LearningSession, session_id)
    if session is None or session.user_id != user.id:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.post("/sessions", response_model=SessionOut, status_code=201)
def create_session(
    payload: SessionCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LearningSession:
    if payload.topic_id:
        topic = owned_topic(db, user, payload.topic_id)
    else:
        topics = all_user_topics(db, user)
        if not topics:
            raise HTTPException(status_code=400, detail="Create learning content first")
        topic = topics[0]
    session = LearningSession(
        user_id=user.id, topic_id=topic.id, transcript=[], provider="pending"
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.post("/sessions/{session_id}/messages", response_model=ChatOut)
def post_message(
    session_id: str,
    payload: MessageCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChatOut:
    _owned_session(db, user, session_id)
    session, reply, provider, model = chat_service(
        db, user, payload.message, None, session_id
    )
    return ChatOut(session_id=session.id, reply=reply, provider=provider, model=model)


@router.get("/sessions/{session_id}", response_model=SessionOut)
def get_session(
    session_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LearningSession:
    return _owned_session(db, user, session_id)


@router.get("/history", response_model=list[SessionOut])
def history(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[LearningSession]:
    return list(
        db.scalars(
            select(LearningSession)
            .where(LearningSession.user_id == user.id)
            .order_by(LearningSession.created_at.desc())
            .limit(50)
        )
    )
