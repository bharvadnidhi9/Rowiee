from __future__ import annotations

import uuid
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.config import settings
from app.db.session import get_db
from app.models.entities import (
    Chapter,
    Source,
    SourceChunk,
    Space,
    Subject,
    Topic,
    User,
)
from app.schemas.source_dto import (
    ChunkOut,
    ConfirmIn,
    RetrieveIn,
    RetrievedChunkOut,
    SourceOut,
    StructureOut,
)
from app.services.extraction import (
    ExtractionError,
    chunk_spans,
    extract_text,
    validate_upload,
)
from app.services.retrieval import retrieve_chunks
from app.services.structure import structure_text

router = APIRouter(prefix="/api", tags=["sources"])

ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "uploaded": {"extracted", "failed"},
    "extracted": {"structured", "failed"},
    "structured": {"confirmed", "failed"},
    "confirmed": set(),
    "failed": set(),
}


def _owned(db: Session, model: Any, obj_id: str, user_id: str, label: str) -> Any:
    row = db.get(model, obj_id)
    if row is None or getattr(row, "user_id", None) != user_id:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


def _source(db: Session, source_id: str, user_id: str) -> Source:
    return _owned(db, Source, source_id, user_id, "Source")


def _transition(source: Source, next_status: str) -> None:
    if next_status not in ALLOWED_TRANSITIONS.get(source.status, set()):
        raise HTTPException(
            status_code=400,
            detail=f"Illegal source transition: {source.status} -> {next_status}",
        )
    source.status = next_status


def _chunks(db: Session, source_id: str, user_id: str) -> list[SourceChunk]:
    return list(
        db.scalars(
            select(SourceChunk)
            .where(SourceChunk.source_id == source_id, SourceChunk.user_id == user_id)
            .order_by(SourceChunk.chunk_index)
        ).all()
    )


@router.post("/sources/retrieve", response_model=list[RetrievedChunkOut])
def retrieve(payload: RetrieveIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if payload.space_id:
        _owned(db, Space, payload.space_id, user.id, "Space")
    if payload.subject_id:
        _owned(db, Subject, payload.subject_id, user.id, "Subject")
    if payload.topic_id:
        _owned(db, Topic, payload.topic_id, user.id, "Topic")
    results = retrieve_chunks(
        db,
        user_id=user.id,
        query=payload.query,
        space_id=payload.space_id,
        subject_id=payload.subject_id,
        topic_id=payload.topic_id,
        top_k=payload.top_k,
    )
    return results


@router.get("/sources", response_model=list[SourceOut])
def list_sources(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list(
        db.scalars(
            select(Source).where(Source.user_id == user.id).order_by(Source.created_at.desc())
        ).all()
    )


@router.post("/sources/upload", response_model=SourceOut)
async def upload_source(
    file: UploadFile = File(...),
    space_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if space_id:
        _owned(db, Space, space_id, user.id, "Space")
    max_bytes = settings.max_upload_mb * 1024 * 1024
    data = await file.read(max_bytes + 1)
    try:
        ext, mime = validate_upload(file.filename or "", file.content_type or "", data, max_bytes)
        text = extract_text(file.filename or "", file.content_type or "", data, validated=True)
    except ExtractionError as exc:
        if str(exc) == "FILE_TOO_LARGE":
            raise HTTPException(status_code=413, detail=str(exc)) from exc
        if str(exc) == "OCR_UNAVAILABLE":
            raise HTTPException(
                status_code=422,
                detail="OCR is unavailable. Install Tesseract or configure GEMINI_API_KEY for scanned documents.",
            ) from exc
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    stored_name = f"{uuid.uuid4().hex}{ext}"
    upload_dir = Path(settings.upload_dir).resolve()
    upload_dir.mkdir(parents=True, exist_ok=True)
    target = upload_dir / stored_name
    try:
        target.write_bytes(data)
    except OSError as exc:
        raise HTTPException(status_code=500, detail="Could not store uploaded file") from exc

    source = Source(
        user_id=user.id,
        space_id=space_id,
        filename=Path(file.filename or "upload").name,
        stored_name=stored_name,
        content_type=mime,
        size_bytes=len(data),
        status="uploaded",
        method="",
        error_message="",
        extracted_text=text,
    )
    db.add(source)
    db.flush()
    for index, chunk in enumerate(chunk_spans(text)):
        db.add(
            SourceChunk(
                user_id=user.id,
                source_id=source.id,
                chunk_index=index,
                text=chunk.text,
                meta={
                    "char_start": chunk.start,
                    "char_end": chunk.end,
                    "space_id": space_id,
                    "subject_id": None,
                    "topic_id": None,
                },
            )
        )
    _transition(source, "extracted")
    try:
        db.commit()
    except Exception:
        db.rollback()
        try:
            target.unlink(missing_ok=True)
        except OSError:
            pass
        raise
    db.refresh(source)
    return source


@router.get("/sources/{source_id}", response_model=SourceOut)
def get_source(source_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _source(db, source_id, user.id)


@router.get("/sources/{source_id}/chunks", response_model=list[ChunkOut])
def get_chunks(source_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _source(db, source_id, user.id)
    return _chunks(db, source_id, user.id)


@router.get("/sources/{source_id}/structure", response_model=StructureOut)
def get_structure(source_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    source = _source(db, source_id, user.id)
    if source.status not in {"extracted", "structured"}:
        raise HTTPException(status_code=400, detail=f"Structure unavailable for status {source.status}")
    result = structure_text(source.extracted_text)
    if source.status == "extracted":
        _transition(source, "structured")
        source.method = result["method"]
        db.commit()
        db.refresh(source)
    return {
        "source_id": source.id,
        "method": result["method"],
        "subjects": result["subjects"],
        "raw_text_preview": result["raw_text_preview"],
    }


@router.post("/sources/{source_id}/confirm")
def confirm_structure(
    source_id: str,
    payload: ConfirmIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    source = _source(db, source_id, user.id)
    if source.space_id and payload.space_id != source.space_id:
        raise HTTPException(status_code=400, detail="space_id does not match the source")
    if not payload.space_id:
        raise HTTPException(status_code=400, detail="space_id is required")
    _owned(db, Space, payload.space_id, user.id, "Space")
    _transition(source, "confirmed")

    subjects: list[Subject] = []
    topic_info: list[dict[str, str]] = []
    subject_pos = len(
        db.scalars(select(Subject).where(Subject.space_id == payload.space_id, Subject.user_id == user.id)).all()
    )
    for si, subject_node in enumerate(payload.subjects):
        subject = Subject(
            user_id=user.id,
            space_id=payload.space_id,
            name=subject_node.name.strip()[:200],
            position=subject_pos + si,
        )
        db.add(subject)
        db.flush()
        subjects.append(subject)
        chapter_pos = 0
        for chapter_node in subject_node.children:
            chapter = Chapter(
                user_id=user.id,
                subject_id=subject.id,
                name=chapter_node.name.strip()[:200],
                position=chapter_pos,
            )
            chapter_pos += 1
            db.add(chapter)
            db.flush()
            for ti, topic_node in enumerate(chapter_node.children):
                topic = Topic(
                    user_id=user.id,
                    chapter_id=chapter.id,
                    name=topic_node.name.strip()[:300],
                    position=ti,
                )
                db.add(topic)
                db.flush()
                topic_info.append(
                    {
                        "topic_id": topic.id,
                        "subject_id": subject.id,
                        "chapter_id": chapter.id,
                        "name": topic.name,
                    }
                )

    chunks = _chunks(db, source.id, user.id)
    for index, chunk in enumerate(chunks):
        meta = dict(chunk.meta or {})
        lowered = chunk.text.lower()
        matched = next((t for t in topic_info if t["name"].lower() in lowered), None)
        if matched is None and topic_info:
            matched = topic_info[index % len(topic_info)]
        meta.update(
            {
                "space_id": payload.space_id,
                "subject_id": matched["subject_id"] if matched else None,
                "chapter_id": matched["chapter_id"] if matched else None,
                "topic_id": matched["topic_id"] if matched else None,
            }
        )
        chunk.meta = meta

    source.method = source.method or "heuristic"
    db.commit()
    return {
        "ok": True,
        "source_id": source.id,
        "subjects_created": len(subjects),
        "topics_created": len(topic_info),
    }
