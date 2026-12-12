"""Syllabus upload, curriculum generation, roadmap review and approval."""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.curriculum.extraction import parse_outline
from app.curriculum.service import (
    add_topic,
    create_from_text,
    create_from_upload,
    delete_topic,
    generate_curriculum,
    materialise,
    owned_topic_in_syllabus,
    regenerate_topics,
    reorder_topics,
    roadmap as build_roadmap,
    update_title,
    update_topic,
)
from app.database.session import get_db
from app.models.entities import Chapter, Syllabus, SyllabusDocument, Topic, User
from app.schemas.dto import (
    ChapterOut,
    CurriculumGenerateRequest,
    RegenerateRequest,
    RoadmapOut,
    SubjectOut,
    SyllabusCreate,
    SyllabusOut,
    SyllabusUpdate,
    TopicCreate,
    TopicOut,
    TopicReorder,
    TopicUpdate,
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


def _get_owned(db: Session, user: User, syllabus_id: str) -> Syllabus:
    syllabus = db.get(Syllabus, syllabus_id)
    if syllabus is None or syllabus.user_id != user.id:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    return syllabus


@router.get("/{syllabus_id}")
def get_syllabus(
    syllabus_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SyllabusOut:
    return SyllabusOut.model_validate(_get_owned(db, user, syllabus_id))


@router.patch("/{syllabus_id}", response_model=SyllabusOut)
def rename_syllabus(
    syllabus_id: str,
    payload: SyllabusUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Syllabus:
    return update_title(db, _get_owned(db, user, syllabus_id), payload.title)


@router.post("/{syllabus_id}/topics", response_model=TopicOut, status_code=201)
def create_topic(
    syllabus_id: str,
    payload: TopicCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Topic:
    return add_topic(
        db,
        _get_owned(db, user, syllabus_id),
        payload.title,
        payload.description,
        payload.chapter_id,
        payload.mandatory,
    )


@router.patch("/{syllabus_id}/topics/{topic_id}", response_model=TopicOut)
def edit_topic(
    syllabus_id: str,
    topic_id: str,
    payload: TopicUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Topic:
    return update_topic(
        db, _get_owned(db, user, syllabus_id), topic_id, payload.model_dump(exclude_unset=True)
    )


@router.delete("/{syllabus_id}/topics/{topic_id}", status_code=204)
def remove_topic(
    syllabus_id: str,
    topic_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    delete_topic(db, _get_owned(db, user, syllabus_id), topic_id)


@router.post("/{syllabus_id}/topics/reorder", status_code=204)
def reorder(
    syllabus_id: str,
    payload: TopicReorder,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    reorder_topics(db, _get_owned(db, user, syllabus_id), payload.topic_ids)


@router.post("/{syllabus_id}/regenerate", response_model=ChapterOut)
def regenerate(
    syllabus_id: str,
    payload: RegenerateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChapterOut:
    chapter = regenerate_topics(
        db, user, _get_owned(db, user, syllabus_id), payload.chapter_id, payload.request
    )
    return ChapterOut(
        id=chapter.id,
        title=chapter.title,
        position=chapter.position,
        mandatory=chapter.mandatory,
        topics=[TopicOut.model_validate(topic) for topic in chapter.topics]
        if hasattr(chapter, "topics")
        else [
            TopicOut.model_validate(topic)
            for topic in db.scalars(select(Topic).where(Topic.chapter_id == chapter.id))
        ],
    )
