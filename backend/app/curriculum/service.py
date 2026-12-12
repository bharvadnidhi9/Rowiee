"""Curriculum creation, roadmap materialisation and coverage calculation."""

from __future__ import annotations

from pathlib import Path

from fastapi import HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.schemas import ChapterSpec, CurriculumSpec, UnitSpec
from app.ai.service import AIServiceError, generate_structured
from app.core.config import get_settings
from app.curriculum.extraction import UnsupportedDocument, extract_text, parse_outline
from app.models.entities import (
    Answer,
    Assessment,
    Chapter,
    LearningMistake,
    LearningSession,
    Lesson,
    Question,
    RevisionSchedule,
    Subject,
    Syllabus,
    SyllabusDocument,
    Topic,
    TopicDependency,
    TopicMastery,
    Unit,
    User,
)

STORAGE_ROOT = Path(__file__).resolve().parents[2] / "storage" / "uploads"


def _owned_subject(db: Session, user: User, subject_id: str) -> Subject:
    subject = db.get(Subject, subject_id)
    if subject is None or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Subject not found")
    return subject


def _owned_syllabus(db: Session, user: User, syllabus_id: str) -> Syllabus:
    syllabus = db.get(Syllabus, syllabus_id)
    if syllabus is None or syllabus.user_id != user.id:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    return syllabus


def create_from_text(
    db: Session, user: User, subject_id: str, title: str, source_type: str, text: str
) -> Syllabus:
    _owned_subject(db, user, subject_id)
    syllabus = Syllabus(
        user_id=user.id, subject_id=subject_id, title=title, source_type=source_type
    )
    db.add(syllabus)
    db.flush()
    db.add(
        SyllabusDocument(
            syllabus_id=syllabus.id,
            filename=f"{title}.txt",
            content_type="text/plain",
            size_bytes=len(text.encode("utf-8")),
            storage_path="inline://text",
            extracted_text=text,
        )
    )
    db.commit()
    db.refresh(syllabus)
    return syllabus


async def create_from_upload(
    db: Session, user: User, subject_id: str, title: str, upload: UploadFile
) -> Syllabus:
    _owned_subject(db, user, subject_id)
    data = await upload.read()
    await upload.close()
    try:
        text = extract_text(upload.filename or "syllabus", upload.content_type or "", data)
    except UnsupportedDocument as exc:
        raise HTTPException(status_code=415, detail=str(exc)) from exc

    syllabus = Syllabus(
        user_id=user.id, subject_id=subject_id, title=title, source_type="upload"
    )
    db.add(syllabus)
    db.flush()
    target_dir = STORAGE_ROOT / user.id
    target_dir.mkdir(parents=True, exist_ok=True)
    safe_name = (upload.filename or "syllabus").replace("/", "_").replace("\\", "_")
    path = target_dir / f"{syllabus.id}-{safe_name}"
    path.write_bytes(data)
    db.add(
        SyllabusDocument(
            syllabus_id=syllabus.id,
            filename=safe_name,
            content_type=upload.content_type or "application/octet-stream",
            size_bytes=len(data),
            storage_path=str(path),
            extracted_text=text,
        )
    )
    db.commit()
    db.refresh(syllabus)
    return syllabus


def generate_curriculum(
    db: Session, user: User, subject_id: str, request: str
) -> Syllabus:
    subject = _owned_subject(db, user, subject_id)
    try:
        spec, _ = generate_structured(
            db,
            "curriculum",
            CurriculumSpec,
            {"request": request, "subject": subject.name, "department_id": subject.department_id},
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    syllabus = create_from_text(
        db, user, subject_id, f"AI roadmap: {subject.name}", "ai_generated", request
    )
    materialise(db, syllabus, spec)
    return syllabus


def materialise(db: Session, syllabus: Syllabus, spec: CurriculumSpec) -> None:
    """Create the unit/chapter/topic tree. Replaces the draft roadmap."""
    unit_ids = select(Unit.id).where(Unit.syllabus_id == syllabus.id)
    chapter_ids = select(Chapter.id).where(Chapter.unit_id.in_(unit_ids))
    topic_ids = select(Topic.id).where(Topic.chapter_id.in_(chapter_ids))
    for dependency in db.scalars(
        select(TopicDependency).where(TopicDependency.topic_id.in_(topic_ids))
    ):
        db.delete(dependency)
    for topic in db.scalars(select(Topic).where(Topic.id.in_(topic_ids))):
        db.delete(topic)
    for chapter in db.scalars(select(Chapter).where(Chapter.id.in_(chapter_ids))):
        db.delete(chapter)
    for unit in db.scalars(select(Unit).where(Unit.id.in_(unit_ids))):
        db.delete(unit)
    db.flush()

    for unit_index, unit_spec in enumerate(spec.units):
        unit = Unit(
            subject_id=syllabus.subject_id,
            syllabus_id=syllabus.id,
            title=unit_spec.title,
            position=unit_index,
        )
        db.add(unit)
        db.flush()
        for chapter_index, chapter_spec in enumerate(unit_spec.chapters):
            chapter = Chapter(
                unit_id=unit.id,
                title=chapter_spec.title,
                position=chapter_index,
            )
            db.add(chapter)
            db.flush()
            for topic_index, topic_title in enumerate(chapter_spec.topics):
                db.add(
                    Topic(
                        chapter_id=chapter.id,
                        title=topic_title,
                        position=topic_index,
                    )
                )
    db.commit()


def update_title(db: Session, syllabus: Syllabus, title: str) -> Syllabus:
    syllabus.title = title
    db.commit()
    db.refresh(syllabus)
    return syllabus


def _first_chapter(db: Session, syllabus: Syllabus) -> Chapter:
    unit = db.scalar(
        select(Unit).where(Unit.syllabus_id == syllabus.id).order_by(Unit.position)
    )
    if unit is None:
        unit = Unit(subject_id=syllabus.subject_id, syllabus_id=syllabus.id, title="Course")
        db.add(unit)
        db.flush()
    chapter = db.scalar(
        select(Chapter).where(Chapter.unit_id == unit.id).order_by(Chapter.position)
    )
    if chapter is None:
        chapter = Chapter(unit_id=unit.id, title="Topics")
        db.add(chapter)
        db.flush()
    return chapter


def add_topic(
    db: Session,
    syllabus: Syllabus,
    title: str,
    description: str,
    chapter_id: str | None,
    mandatory: bool,
) -> Topic:
    chapter = db.get(Chapter, chapter_id) if chapter_id else _first_chapter(db, syllabus)
    if chapter is None or db.get(Unit, chapter.unit_id).syllabus_id != syllabus.id:
        raise HTTPException(status_code=404, detail="Chapter not found in this syllabus")
    position = len(list(db.scalars(select(Topic).where(Topic.chapter_id == chapter.id))))
    topic = Topic(
        chapter_id=chapter.id,
        title=title,
        description=description,
        position=position,
        mandatory=mandatory,
    )
    db.add(topic)
    db.commit()
    db.refresh(topic)
    return topic


def owned_topic_in_syllabus(db: Session, syllabus: Syllabus, topic_id: str) -> Topic:
    topic = db.get(Topic, topic_id)
    if topic is None:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.get(Chapter, topic.chapter_id)
    unit = db.get(Unit, chapter.unit_id) if chapter else None
    if unit is None or unit.syllabus_id != syllabus.id:
        raise HTTPException(status_code=404, detail="Topic not found in this syllabus")
    return topic


def update_topic(
    db: Session, syllabus: Syllabus, topic_id: str, values: dict
) -> Topic:
    topic = owned_topic_in_syllabus(db, syllabus, topic_id)
    for field, value in values.items():
        if value is not None:
            setattr(topic, field, value)
    db.commit()
    db.refresh(topic)
    return topic


def delete_topic(db: Session, syllabus: Syllabus, topic_id: str) -> None:
    topic = owned_topic_in_syllabus(db, syllabus, topic_id)
    for dependency in db.scalars(
        select(TopicDependency).where(
            (TopicDependency.topic_id == topic_id)
            | (TopicDependency.prerequisite_id == topic_id)
        )
    ):
        db.delete(dependency)
    for mastery in db.scalars(select(TopicMastery).where(TopicMastery.topic_id == topic_id)):
        db.delete(mastery)
    for mistake in db.scalars(select(LearningMistake).where(LearningMistake.topic_id == topic_id)):
        db.delete(mistake)
    for revision in db.scalars(
        select(RevisionSchedule).where(RevisionSchedule.topic_id == topic_id)
    ):
        db.delete(revision)
    for question in db.scalars(select(Question).where(Question.topic_id == topic_id)):
        for answer in db.scalars(select(Answer).where(Answer.question_id == question.id)):
            db.delete(answer)
        db.delete(question)
    for lesson in db.scalars(select(Lesson).where(Lesson.topic_id == topic_id)):
        for session in db.scalars(
            select(LearningSession).where(LearningSession.lesson_id == lesson.id)
        ):
            db.delete(session)
        db.delete(lesson)
    db.delete(topic)
    db.commit()


def reorder_topics(db: Session, syllabus: Syllabus, topic_ids: list[str]) -> None:
    topics = [owned_topic_in_syllabus(db, syllabus, topic_id) for topic_id in topic_ids]
    for position, topic in enumerate(topics):
        topic.position = position
    db.commit()


def regenerate_topics(
    db: Session, user: User, syllabus: Syllabus, chapter_id: str | None, request: str
) -> Chapter:
    chapter = db.get(Chapter, chapter_id) if chapter_id else _first_chapter(db, syllabus)
    if chapter is None or db.get(Unit, chapter.unit_id).syllabus_id != syllabus.id:
        raise HTTPException(status_code=404, detail="Chapter not found in this syllabus")
    try:
        spec, _result = generate_structured(
            db,
            "curriculum",
            CurriculumSpec,
            {"request": request, "chapter": chapter.title, "subject": syllabus.title},
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    new_titles = [
        topic_title
        for unit in spec.units
        for subchapter in unit.chapters
        for topic_title in subchapter.topics
    ]
    if not new_titles:
        raise HTTPException(status_code=502, detail="No topics were regenerated")
    for topic in list(db.scalars(select(Topic).where(Topic.chapter_id == chapter.id))):
        db.delete(topic)
    db.flush()
    for position, title in enumerate(new_titles):
        db.add(
            Topic(chapter_id=chapter.id, title=title, position=position, mandatory=False)
        )
    syllabus.status = "draft"
    db.commit()
    db.refresh(chapter)
    return chapter


def roadmap(db: Session, syllabus: Syllabus) -> dict:
    units = list(
        db.scalars(select(Unit).where(Unit.syllabus_id == syllabus.id).order_by(Unit.position))
    )
    payload = []
    total = 0
    completed = 0
    for unit in units:
        chapters = []
        for chapter in db.scalars(
            select(Chapter).where(Chapter.unit_id == unit.id).order_by(Chapter.position)
        ):
            topics = []
            for topic in db.scalars(
                select(Topic).where(Topic.chapter_id == chapter.id).order_by(Topic.position)
            ):
                total += 1
                completed += int(topic.status == "mastered")
                topics.append(topic)
            chapters.append((chapter, topics))
        payload.append((unit, chapters))
    return {
        "syllabus": syllabus,
        "units": payload,
        "coverage": {
            "total_topics": total,
            "mastered_topics": completed,
            "coverage_percent": round(100 * completed / total, 1) if total else 0.0,
        },
    }
