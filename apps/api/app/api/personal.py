from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.entities import (
    ActivityEvent,
    Answer,
    Assessment,
    Attempt,
    Bookmark,
    Chapter,
    Conversation,
    Message,
    Mistake,
    Note,
    Question,
    Source,
    SourceChunk,
    Space,
    StudySession,
    Subject,
    Topic,
    TopicMastery,
    User,
    utcnow,
)
from app.schemas.learning_dto import BookmarkIn, BookmarkOut, NoteIn, NoteOut

router = APIRouter(prefix="/api", tags=["personal"])


def _owned(db: Session, model, obj_id: str, user_id: str, label: str):
    row = db.get(model, obj_id)
    if row is None or getattr(row, "user_id", None) != user_id:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


@router.get("/notes", response_model=list[NoteOut])
def list_notes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(
        select(Note).where(Note.user_id == user.id).order_by(Note.updated_at.desc())
    ).all()


@router.get("/notes/{note_id}", response_model=NoteOut)
def get_note(note_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _owned(db, Note, note_id, user.id, "Note")


@router.post("/notes", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if payload.topic_id:
        _owned(db, Topic, payload.topic_id, user.id, "Topic")
    row = Note(
        user_id=user.id,
        topic_id=payload.topic_id,
        title=payload.title.strip(),
        content=payload.content,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.patch("/notes/{note_id}", response_model=NoteOut)
def update_note(
    note_id: str,
    payload: NoteIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    row = _owned(db, Note, note_id, user.id, "Note")
    if payload.topic_id:
        _owned(db, Topic, payload.topic_id, user.id, "Topic")
    row.title = payload.title.strip()
    row.content = payload.content
    row.topic_id = payload.topic_id
    db.commit()
    db.refresh(row)
    return row


@router.delete("/notes/{note_id}")
def delete_note(note_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _owned(db, Note, note_id, user.id, "Note")
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.get("/bookmarks", response_model=list[BookmarkOut])
def list_bookmarks(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(
        select(Bookmark).where(Bookmark.user_id == user.id).order_by(Bookmark.created_at.desc())
    ).all()


@router.get("/bookmarks/{bookmark_id}", response_model=BookmarkOut)
def get_bookmark(
    bookmark_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return _owned(db, Bookmark, bookmark_id, user.id, "Bookmark")


@router.post("/bookmarks", response_model=BookmarkOut, status_code=status.HTTP_201_CREATED)
def create_bookmark(
    payload: BookmarkIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    _owned(db, Topic, payload.topic_id, user.id, "Topic")
    existing = db.scalar(
        select(Bookmark).where(
            Bookmark.user_id == user.id,
            Bookmark.topic_id == payload.topic_id,
        )
    )
    if existing:
        raise HTTPException(status_code=409, detail="Topic is already bookmarked")
    row = Bookmark(user_id=user.id, topic_id=payload.topic_id, label=payload.label.strip())
    db.add(row)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Topic is already bookmarked") from exc
    db.refresh(row)
    return row


@router.patch("/bookmarks/{bookmark_id}", response_model=BookmarkOut)
def update_bookmark(
    bookmark_id: str,
    payload: BookmarkIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    row = _owned(db, Bookmark, bookmark_id, user.id, "Bookmark")
    if payload.topic_id != row.topic_id:
        _owned(db, Topic, payload.topic_id, user.id, "Topic")
    row.label = payload.label.strip()
    row.topic_id = payload.topic_id
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Topic is already bookmarked") from exc
    db.refresh(row)
    return row


@router.delete("/bookmarks/{bookmark_id}")
def delete_bookmark(
    bookmark_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    row = _owned(db, Bookmark, bookmark_id, user.id, "Bookmark")
    db.delete(row)
    db.commit()
    return {"ok": True}


def _rows(db: Session, model, user_id: str) -> list[dict]:
    rows = db.scalars(select(model).where(model.user_id == user_id)).all()
    return [jsonable_encoder({k: v for k, v in row.__dict__.items() if k != "_sa_instance_state"}) for row in rows]


@router.get("/export")
def export_data(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    data = {
        "exported_at": jsonable_encoder(utcnow()),
        "user": jsonable_encoder(
            {
                "id": user.id,
                "email": user.email,
                "name": user.name,
                "timezone": user.timezone,
                "created_at": user.created_at,
            }
        ),
        "spaces": _rows(db, Space, user.id),
        "subjects": _rows(db, Subject, user.id),
        "chapters": _rows(db, Chapter, user.id),
        "topics": _rows(db, Topic, user.id),
        "notes": _rows(db, Note, user.id),
        "bookmarks": _rows(db, Bookmark, user.id),
        "sources": _rows(db, Source, user.id),
        "source_chunks": _rows(db, SourceChunk, user.id),
        "conversations": _rows(db, Conversation, user.id),
        "messages": _rows(db, Message, user.id),
        "study_sessions": _rows(db, StudySession, user.id),
        "assessments": _rows(db, Assessment, user.id),
        "questions": _rows(db, Question, user.id),
        "attempts": _rows(db, Attempt, user.id),
        "answers": _rows(db, Answer, user.id),
        "mistakes": _rows(db, Mistake, user.id),
        "activity_events": _rows(db, ActivityEvent, user.id),
        "topic_mastery": _rows(db, TopicMastery, user.id),
    }
    return JSONResponse(
        content=jsonable_encoder(data),
        headers={"Content-Disposition": 'attachment; filename="rowiee-export.json"'},
    )
