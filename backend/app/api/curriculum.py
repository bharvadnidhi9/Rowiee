"""Syllabus upload, curriculum generation, roadmap review and approval."""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.curriculum.extraction import parse_outline
from app.curriculum.service import (
    create_from_text,
    create_from_upload,
    generate_curriculum,
    materialise,
    roadmap as build_roadmap,
)
from app.database.session import get_db
from app.models.entities import Syllabus, SyllabusDocument, User
from app.schemas.dto import (
    ChapterOut,
    CurriculumGenerateRequest,
    RoadmapOut,
    SubjectOut,
    SyllabusCreate,
    SyllabusOut,
    TopicOut,
    UnitOut,
)
from app.services.auth import get_current_user

router = APIRouter(prefix="/curriculum", tags=["curriculum"])


@router.post("/syllabus", response_model=SyllabusOut, status_code=201)
def create_syllabus(
    payload: SyllabusCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Syllabus:
    syllabus = create_from_text(
        db, user, payload.subject_id, payload.title, payload.source_type, payload.text
    )
    materialise(db, syllabus, parse_outline(payload.text))
    return syllabus


@router.post("/upload", response_model=SyllabusOut, status_code=201)
async def upload_syllabus(
    subject_id: str = Form(...),
    title: str = Form(...),
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Syllabus:
    syllabus = await create_from_upload(db, user, subject_id, title, file)
    doc = db.scalar(
        select(SyllabusDocument).where(SyllabusDocument.syllabus_id == syllabus.id)
    )
    materialise(db, syllabus, parse_outline(doc.extracted_text if doc else ""))
    return syllabus


@router.post("/generate", response_model=SyllabusOut, status_code=201)
def generate(
    payload: CurriculumGenerateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Syllabus:
    return generate_curriculum(db, user, payload.subject_id, payload.request)


@router.get("/syllabuses", response_model=list[SyllabusOut])
def list_syllabuses(
    subject_id: str | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Syllabus]:
    query = select(Syllabus).where(Syllabus.user_id == user.id)
    if subject_id:
        query = query.where(Syllabus.subject_id == subject_id)
    return list(db.scalars(query.order_by(Syllabus.created_at)))


@router.get("/{syllabus_id}/roadmap", response_model=RoadmapOut)
def get_roadmap(
    syllabus_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RoadmapOut:
    syllabus = db.get(Syllabus, syllabus_id)
    if syllabus is None or syllabus.user_id != user.id:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    data = build_roadmap(db, syllabus)
    units = []
    for unit, chapters in data["units"]:
        chapter_out = []
        for chapter, topics in chapters:
            chapter_out.append(
                ChapterOut(
                    id=chapter.id,
                    title=chapter.title,
                    position=chapter.position,
                    mandatory=chapter.mandatory,
                    topics=[TopicOut.model_validate(topic) for topic in topics],
                )
            )
        units.append(
            UnitOut(
                id=unit.id,
                title=unit.title,
                position=unit.position,
                mandatory=unit.mandatory,
                chapters=chapter_out,
            )
        )
    return RoadmapOut(
        syllabus_id=syllabus.id,
        status=syllabus.status,
        units=units,
        coverage=data["coverage"],
    )


@router.post("/{syllabus_id}/approve", response_model=SyllabusOut)
def approve_roadmap(
    syllabus_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Syllabus:
    syllabus = db.get(Syllabus, syllabus_id)
    if syllabus is None or syllabus.user_id != user.id:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    syllabus.status = "approved"
    db.commit()
    db.refresh(syllabus)
    return syllabus
