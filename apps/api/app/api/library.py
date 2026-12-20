from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.db.session import get_db
from app.core.auth import get_current_user
from app.models.entities import User, Space, Subject, Chapter, Topic
from app.schemas.dto import SpaceIn, SpaceOut, SubjectIn, SubjectOut, ChapterIn, ChapterOut, TopicIn, TopicOut, ReorderIn, BulkImportIn

router = APIRouter(prefix="/api", tags=["library"])


def _next_pos(values):
    return (max(values) + 1) if values else 0


def _get_owned(db: Session, model, obj_id: str, user_id: str, label: str):
    row = db.get(model, obj_id)
    if not row or row.user_id != user_id:
        raise HTTPException(404, f"{label} not found")
    return row


@router.get("/spaces", response_model=list[SpaceOut])
def list_spaces(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Space).where(Space.user_id == user.id).order_by(Space.position, Space.created_at)).all()


@router.post("/spaces", response_model=SpaceOut)
def create_space(payload: SpaceIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    pos = _next_pos([s.position for s in db.scalars(select(Space).where(Space.user_id == user.id)).all()])
    space = Space(user_id=user.id, name=payload.name.strip(), description=payload.description.strip(), position=pos)
    db.add(space); db.commit(); db.refresh(space); return space


@router.get("/spaces/{space_id}", response_model=SpaceOut)
def get_space(space_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _get_owned(db, Space, space_id, user.id, "Space")


@router.patch("/spaces/{space_id}", response_model=SpaceOut)
def update_space(space_id: str, payload: SpaceIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    space = _get_owned(db, Space, space_id, user.id, "Space")
    space.name = payload.name.strip(); space.description = payload.description.strip()
    db.commit(); db.refresh(space); return space


@router.delete("/spaces/{space_id}")
def delete_space(space_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    space = _get_owned(db, Space, space_id, user.id, "Space")
    db.delete(space); db.commit(); return {"ok": True}


@router.post("/spaces/reorder")
def reorder_spaces(payload: ReorderIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(select(Space).where(Space.user_id == user.id)).all()
    by_id = {r.id: r for r in rows}
    if set(payload.ordered_ids) != set(by_id.keys()):
        raise HTTPException(400, "ordered_ids must match exactly")
    for i, rid in enumerate(payload.ordered_ids): by_id[rid].position = i
    db.commit(); return {"ok": True}


@router.get("/spaces/{space_id}/subjects", response_model=list[SubjectOut])
def list_subjects(space_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Space, space_id, user.id, "Space")
    return db.scalars(select(Subject).where(Subject.space_id == space_id, Subject.user_id == user.id).order_by(Subject.position)).all()


@router.post("/spaces/{space_id}/subjects", response_model=SubjectOut)
def create_subject(space_id: str, payload: SubjectIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Space, space_id, user.id, "Space")
    pos = _next_pos([s.position for s in db.scalars(select(Subject).where(Subject.space_id == space_id, Subject.user_id == user.id)).all()])
    row = Subject(user_id=user.id, space_id=space_id, name=payload.name.strip(), position=pos)
    db.add(row); db.commit(); db.refresh(row); return row


@router.post("/spaces/{space_id}/subjects/reorder")
def reorder_subjects(space_id: str, payload: ReorderIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Space, space_id, user.id, "Space")
    rows = db.scalars(select(Subject).where(Subject.space_id == space_id, Subject.user_id == user.id)).all()
    by_id = {r.id: r for r in rows}
    if set(payload.ordered_ids) != set(by_id.keys()): raise HTTPException(400, "ordered_ids must match exactly")
    for i, rid in enumerate(payload.ordered_ids): by_id[rid].position = i
    db.commit(); return {"ok": True}


@router.patch("/subjects/{subject_id}", response_model=SubjectOut)
def update_subject(subject_id: str, payload: SubjectIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _get_owned(db, Subject, subject_id, user.id, "Subject")
    row.name = payload.name.strip(); db.commit(); db.refresh(row); return row


@router.delete("/subjects/{subject_id}")
def delete_subject(subject_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _get_owned(db, Subject, subject_id, user.id, "Subject")
    db.delete(row); db.commit(); return {"ok": True}


@router.get("/subjects/{subject_id}/chapters", response_model=list[ChapterOut])
def list_chapters(subject_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Subject, subject_id, user.id, "Subject")
    return db.scalars(select(Chapter).where(Chapter.subject_id == subject_id, Chapter.user_id == user.id).order_by(Chapter.position)).all()


@router.post("/subjects/{subject_id}/chapters", response_model=ChapterOut)
def create_chapter(subject_id: str, payload: ChapterIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Subject, subject_id, user.id, "Subject")
    pos = _next_pos([c.position for c in db.scalars(select(Chapter).where(Chapter.subject_id == subject_id, Chapter.user_id == user.id)).all()])
    row = Chapter(user_id=user.id, subject_id=subject_id, name=payload.name.strip(), position=pos)
    db.add(row); db.commit(); db.refresh(row); return row


@router.post("/subjects/{subject_id}/chapters/reorder")
def reorder_chapters(subject_id: str, payload: ReorderIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Subject, subject_id, user.id, "Subject")
    rows = db.scalars(select(Chapter).where(Chapter.subject_id == subject_id, Chapter.user_id == user.id)).all()
    by_id = {r.id: r for r in rows}
    if set(payload.ordered_ids) != set(by_id.keys()): raise HTTPException(400, "ordered_ids must match exactly")
    for i, cid in enumerate(payload.ordered_ids): by_id[cid].position = i
    db.commit(); return {"ok": True}


@router.patch("/chapters/{chapter_id}", response_model=ChapterOut)
def update_chapter(chapter_id: str, payload: ChapterIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _get_owned(db, Chapter, chapter_id, user.id, "Chapter")
    row.name = payload.name.strip(); db.commit(); db.refresh(row); return row


@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _get_owned(db, Chapter, chapter_id, user.id, "Chapter")
    db.delete(row); db.commit(); return {"ok": True}


@router.get("/chapters/{chapter_id}/topics", response_model=list[TopicOut])
def list_topics(chapter_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Chapter, chapter_id, user.id, "Chapter")
    return db.scalars(select(Topic).where(Topic.chapter_id == chapter_id, Topic.user_id == user.id).order_by(Topic.position)).all()


@router.post("/chapters/{chapter_id}/topics", response_model=TopicOut)
def create_topic(chapter_id: str, payload: TopicIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Chapter, chapter_id, user.id, "Chapter")
    pos = _next_pos([t.position for t in db.scalars(select(Topic).where(Topic.chapter_id == chapter_id, Topic.user_id == user.id)).all()])
    row = Topic(user_id=user.id, chapter_id=chapter_id, name=payload.name.strip(), position=pos)
    db.add(row); db.commit(); db.refresh(row); return row


@router.post("/chapters/{chapter_id}/topics/reorder")
def reorder_topics(chapter_id: str, payload: ReorderIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Chapter, chapter_id, user.id, "Chapter")
    rows = db.scalars(select(Topic).where(Topic.chapter_id == chapter_id, Topic.user_id == user.id)).all()
    by_id = {r.id: r for r in rows}
    if set(payload.ordered_ids) != set(by_id.keys()): raise HTTPException(400, "ordered_ids must match exactly")
    for i, tid in enumerate(payload.ordered_ids): by_id[tid].position = i
    db.commit(); return {"ok": True}


@router.post("/chapters/{chapter_id}/topics/bulk")
def bulk_topics(chapter_id: str, payload: BulkImportIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_owned(db, Chapter, chapter_id, user.id, "Chapter")
    lines = [ln.strip("-* \t") for ln in payload.text.splitlines()]
    lines = [ln for ln in lines if ln]
    if not lines: raise HTTPException(400, "No topics found")
    existing = db.scalars(select(Topic).where(Topic.chapter_id == chapter_id, Topic.user_id == user.id)).all()
    pos = _next_pos([t.position for t in existing])
    created = []
    for i, name in enumerate(lines[:200]):
        row = Topic(user_id=user.id, chapter_id=chapter_id, name=name[:300], position=pos+i)
        db.add(row); created.append(row)
    db.commit()
    for r in created: db.refresh(r)
    return {"created": len(created), "topics": [{"id": r.id, "name": r.name, "position": r.position} for r in created]}


@router.patch("/topics/{topic_id}", response_model=TopicOut)
def update_topic(topic_id: str, payload: TopicIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _get_owned(db, Topic, topic_id, user.id, "Topic")
    row.name = payload.name.strip(); db.commit(); db.refresh(row); return row


@router.delete("/topics/{topic_id}")
def delete_topic(topic_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    row = _get_owned(db, Topic, topic_id, user.id, "Topic")
    db.delete(row); db.commit(); return {"ok": True}
