"""Space, Subject, Chapter, Topic, Note CRUD endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, delete, func
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import (
    Space,
    SpaceSubject,
    SpaceChapter,
    SpaceTopic,
    Note,
    User,
)
from app.services.auth import get_current_user

router = APIRouter(prefix="/spaces", tags=["spaces"])


# ---------------------------------------------------------------------------
# Space CRUD
# ---------------------------------------------------------------------------

@router.post("/", response_model=dict)
def create_space(
    name: str,
    description: str = "",
    color: str = "#2563EB",
    icon: str = "fa-book-open",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new learning space."""
    space = Space(
        user_id=user.id,
        name=name,
        description=description,
        color=color,
        icon=icon,
    )
    db.add(space)
    db.commit()
    db.refresh(space)
    return {
        "id": space.id,
        "name": space.name,
        "description": space.description,
        "color": space.color,
        "icon": space.icon,
        "created_at": space.created_at.isoformat(),
    }


@router.get("/", response_model=list[dict])
def list_spaces(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all spaces for the current user."""
    spaces = db.scalars(
        select(Space).where(Space.user_id == user.id).order_by(Space.created_at.desc())
    ).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "color": s.color,
            "icon": s.icon,
            "created_at": s.created_at.isoformat(),
        }
        for s in spaces
    ]


@router.get("/{space_id}", response_model=dict)
def get_space(
    space_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a space by ID."""
    space = db.scalar(
        select(Space).where(Space.id == space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")
    return {
        "id": space.id,
        "name": space.name,
        "description": space.description,
        "color": space.color,
        "icon": space.icon,
        "created_at": space.created_at.isoformat(),
        "updated_at": space.updated_at.isoformat(),
    }


@router.put("/{space_id}", response_model=dict)
def update_space(
    space_id: str,
    name: str = None,
    description: str = None,
    color: str = None,
    icon: str = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a space."""
    space = db.scalar(
        select(Space).where(Space.id == space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")
    if name is not None:
        space.name = name
    if description is not None:
        space.description = description
    if color is not None:
        space.color = color
    if icon is not None:
        space.icon = icon
    db.commit()
    db.refresh(space)
    return {
        "id": space.id,
        "name": space.name,
        "description": space.description,
        "color": space.color,
        "icon": space.icon,
    }


@router.delete("/{space_id}", response_model=dict)
def delete_space(
    space_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a space and all its subjects/chapters/topics/notes."""
    space = db.scalar(
        select(Space).where(Space.id == space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")
    db.delete(space)
    db.commit()
    return {"status": "deleted"}


# ---------------------------------------------------------------------------
# Subject CRUD
# ---------------------------------------------------------------------------

@router.post("/{space_id}/subjects", response_model=dict)
def create_subject(
    space_id: str,
    name: str,
    description: str = "",
    color: str = "#2563EB",
    icon: str = "fa-book",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a subject within a space."""
    space = db.scalar(
        select(Space).where(Space.id == space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")
    subject = SpaceSubject(
        space_id=space_id,
        name=name,
        description=description,
        color=color,
        icon=icon,
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return {
        "id": subject.id,
        "name": subject.name,
        "description": subject.description,
        "color": subject.color,
        "icon": subject.icon,
        "created_at": subject.created_at.isoformat(),
    }


@router.get("/{space_id}/subjects", response_model=list[dict])
def list_subjects(
    space_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all subjects in a space."""
    space = db.scalar(
        select(Space).where(Space.id == space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Space not found")
    subjects = db.scalars(
        select(SpaceSubject)
        .where(SpaceSubject.space_id == space_id)
        .order_by(SpaceSubject.position)
    ).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "color": s.color,
            "icon": s.icon,
            "position": s.position,
            "created_at": s.created_at.isoformat(),
        }
        for s in subjects
    ]


@router.get("/subjects/{subject_id}", response_model=dict)
def get_subject(
    subject_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a subject by ID."""
    subject = db.scalar(select(SpaceSubject).where(SpaceSubject.id == subject_id))
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Subject not found")
    return {
        "id": subject.id,
        "name": subject.name,
        "description": subject.description,
        "color": subject.color,
        "icon": subject.icon,
        "position": subject.position,
        "created_at": subject.created_at.isoformat(),
    }


@router.put("/subjects/{subject_id}", response_model=dict)
def update_subject(
    subject_id: str,
    name: str = None,
    description: str = None,
    color: str = None,
    icon: str = None,
    position: int = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a subject."""
    subject = db.scalar(select(SpaceSubject).where(SpaceSubject.id == subject_id))
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Subject not found")
    if name is not None:
        subject.name = name
    if description is not None:
        subject.description = description
    if color is not None:
        subject.color = color
    if icon is not None:
        subject.icon = icon
    if position is not None:
        subject.position = position
    db.commit()
    db.refresh(subject)
    return {
        "id": subject.id,
        "name": subject.name,
        "description": subject.description,
        "color": subject.color,
        "icon": subject.icon,
        "position": subject.position,
    }


@router.delete("/subjects/{subject_id}", response_model=dict)
def delete_subject(
    subject_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a subject and all its chapters/topics/notes."""
    subject = db.scalar(select(SpaceSubject).where(SpaceSubject.id == subject_id))
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(subject)
    db.commit()
    return {"status": "deleted"}


# ---------------------------------------------------------------------------
# Chapter CRUD
# ---------------------------------------------------------------------------

@router.post("/subjects/{subject_id}/chapters", response_model=dict)
def create_chapter(
    subject_id: str,
    name: str,
    description: str = "",
    position: int = 0,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a chapter within a subject."""
    subject = db.scalar(select(SpaceSubject).where(SpaceSubject.id == subject_id))
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Subject not found")
    chapter = SpaceChapter(
        subject_id=subject_id,
        name=name,
        description=description,
        position=position,
    )
    db.add(chapter)
    db.commit()
    db.refresh(chapter)
    return {
        "id": chapter.id,
        "name": chapter.name,
        "description": chapter.description,
        "position": chapter.position,
        "created_at": chapter.created_at.isoformat(),
    }


@router.get("/subjects/{subject_id}/chapters", response_model=list[dict])
def list_chapters(
    subject_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all chapters in a subject."""
    subject = db.scalar(select(SpaceSubject).where(SpaceSubject.id == subject_id))
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Subject not found")
    chapters = db.scalars(
        select(SpaceChapter)
        .where(SpaceChapter.subject_id == subject_id)
        .order_by(SpaceChapter.position)
    ).all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "description": c.description,
            "position": c.position,
            "created_at": c.created_at.isoformat(),
        }
        for c in chapters
    ]


@router.get("/chapters/{chapter_id}", response_model=dict)
def get_chapter(
    chapter_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a chapter by ID."""
    chapter = db.scalar(select(SpaceChapter).where(SpaceChapter.id == chapter_id))
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return {
        "id": chapter.id,
        "name": chapter.name,
        "description": chapter.description,
        "position": chapter.position,
        "created_at": chapter.created_at.isoformat(),
    }


@router.put("/chapters/{chapter_id}", response_model=dict)
def update_chapter(
    chapter_id: str,
    name: str = None,
    description: str = None,
    position: int = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a chapter."""
    chapter = db.scalar(select(SpaceChapter).where(SpaceChapter.id == chapter_id))
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Chapter not found")
    if name is not None:
        chapter.name = name
    if description is not None:
        chapter.description = description
    if position is not None:
        chapter.position = position
    db.commit()
    db.refresh(chapter)
    return {
        "id": chapter.id,
        "name": chapter.name,
        "description": chapter.description,
        "position": chapter.position,
    }


@router.delete("/chapters/{chapter_id}", response_model=dict)
def delete_chapter(
    chapter_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a chapter and all its topics/notes."""
    chapter = db.scalar(select(SpaceChapter).where(SpaceChapter.id == chapter_id))
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Chapter not found")
    db.delete(chapter)
    db.commit()
    return {"status": "deleted"}


# ---------------------------------------------------------------------------
# Topic CRUD
# ---------------------------------------------------------------------------

@router.post("/chapters/{chapter_id}/topics", response_model=dict)
def create_topic(
    chapter_id: str,
    name: str,
    description: str = "",
    position: int = 0,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a topic within a chapter."""
    chapter = db.scalar(select(SpaceChapter).where(SpaceChapter.id == chapter_id))
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Chapter not found")
    topic = SpaceTopic(
        chapter_id=chapter_id,
        name=name,
        description=description,
        position=position,
    )
    db.add(topic)
    db.commit()
    db.refresh(topic)
    return {
        "id": topic.id,
        "name": topic.name,
        "description": topic.description,
        "position": topic.position,
        "status": topic.status,
        "created_at": topic.created_at.isoformat(),
    }


@router.get("/chapters/{chapter_id}/topics", response_model=list[dict])
def list_topics(
    chapter_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all topics in a chapter."""
    chapter = db.scalar(select(SpaceChapter).where(SpaceChapter.id == chapter_id))
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Chapter not found")
    topics = db.scalars(
        select(SpaceTopic)
        .where(SpaceTopic.chapter_id == chapter_id)
        .order_by(SpaceTopic.position)
    ).all()
    return [
        {
            "id": t.id,
            "name": t.name,
            "description": t.description,
            "position": t.position,
            "status": t.status,
            "created_at": t.created_at.isoformat(),
        }
        for t in topics
    ]


@router.get("/topics/{topic_id}", response_model=dict)
def get_topic(
    topic_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a topic by ID."""
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == topic_id))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Topic not found")
    return {
        "id": topic.id,
        "name": topic.name,
        "description": topic.description,
        "position": topic.position,
        "status": topic.status,
        "created_at": topic.created_at.isoformat(),
    }


@router.put("/topics/{topic_id}", response_model=dict)
def update_topic(
    topic_id: str,
    name: str = None,
    description: str = None,
    position: int = None,
    status: str = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a topic."""
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == topic_id))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Topic not found")
    if name is not None:
        topic.name = name
    if description is not None:
        topic.description = description
    if position is not None:
        topic.position = position
    if status is not None:
        topic.status = status
    db.commit()
    db.refresh(topic)
    return {
        "id": topic.id,
        "name": topic.name,
        "description": topic.description,
        "position": topic.position,
        "status": topic.status,
    }


@router.delete("/topics/{topic_id}", response_model=dict)
def delete_topic(
    topic_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a topic and its notes."""
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == topic_id))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Topic not found")
    db.delete(topic)
    db.commit()
    return {"status": "deleted"}


# ---------------------------------------------------------------------------
# Note CRUD
# ---------------------------------------------------------------------------

@router.post("/topics/{topic_id}/notes", response_model=dict)
def create_note(
    topic_id: str,
    title: str,
    content: str = "",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a note within a topic."""
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == topic_id))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Topic not found")
    note = Note(
        topic_id=topic_id,
        space_id=space.id,
        title=title,
        content=content,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return {
        "id": note.id,
        "title": note.title,
        "content": note.content,
        "topic_id": note.topic_id,
        "space_id": note.space_id,
        "created_at": note.created_at.isoformat(),
        "updated_at": note.updated_at.isoformat(),
    }


@router.get("/topics/{topic_id}/notes", response_model=list[dict])
def list_notes(
    topic_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all notes in a topic."""
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == topic_id))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Topic not found")
    notes = db.scalars(
        select(Note)
        .where(Note.topic_id == topic_id)
        .order_by(Note.created_at.desc())
    ).all()
    return [
        {
            "id": n.id,
            "title": n.title,
            "content": n.content,
            "topic_id": n.topic_id,
            "created_at": n.created_at.isoformat(),
            "updated_at": n.updated_at.isoformat(),
        }
        for n in notes
    ]


@router.get("/notes/{note_id}", response_model=dict)
def get_note(
    note_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a note by ID."""
    note = db.scalar(select(Note).where(Note.id == note_id))
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == note.topic_id))
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Note not found")
    return {
        "id": note.id,
        "title": note.title,
        "content": note.content,
        "topic_id": note.topic_id,
        "space_id": note.space_id,
        "created_at": note.created_at.isoformat(),
        "updated_at": note.updated_at.isoformat(),
    }


@router.put("/notes/{note_id}", response_model=dict)
def update_note(
    note_id: str,
    title: str = None,
    content: str = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a note."""
    note = db.scalar(select(Note).where(Note.id == note_id))
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == note.topic_id))
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Note not found")
    if title is not None:
        note.title = title
    if content is not None:
        note.content = content
    db.commit()
    db.refresh(note)
    return {
        "id": note.id,
        "title": note.title,
        "content": note.content,
        "topic_id": note.topic_id,
        "space_id": note.space_id,
        "created_at": note.created_at.isoformat(),
        "updated_at": note.updated_at.isoformat(),
    }


@router.delete("/notes/{note_id}", response_model=dict)
def delete_note(
    note_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a note."""
    note = db.scalar(select(Note).where(Note.id == note_id))
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    topic = db.scalar(select(SpaceTopic).where(SpaceTopic.id == note.topic_id))
    chapter = db.scalar(
        select(SpaceChapter).where(SpaceChapter.id == topic.chapter_id)
    )
    subject = db.scalar(
        select(SpaceSubject).where(SpaceSubject.id == chapter.subject_id)
    )
    space = db.scalar(
        select(Space).where(Space.id == subject.space_id, Space.user_id == user.id)
    )
    if not space:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"status": "deleted"}
