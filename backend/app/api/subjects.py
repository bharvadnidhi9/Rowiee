"""Department and subject management endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Department, Subject, User
from app.schemas.dto import DepartmentOut, SubjectCreate, SubjectOut
from app.services.auth import get_current_user

router = APIRouter(prefix="/subjects", tags=["subjects"])


@router.get("/departments", response_model=list[DepartmentOut])
def list_departments(
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Department]:
    return list(db.scalars(select(Department).order_by(Department.name)))


@router.post("", response_model=SubjectOut, status_code=status.HTTP_201_CREATED)
def create_subject(
    payload: SubjectCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Subject:
    if db.get(Department, payload.department_id) is None:
        raise HTTPException(status_code=404, detail="Department not found")
    subject = Subject(
        user_id=user.id,
        department_id=payload.department_id,
        name=payload.name,
        description=payload.description,
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return subject


@router.get("", response_model=list[SubjectOut])
def list_subjects(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Subject]:
    return list(
        db.scalars(
            select(Subject)
            .where(Subject.user_id == user.id, Subject.status == "active")
            .order_by(Subject.created_at)
        )
    )


@router.get("/{subject_id}", response_model=SubjectOut)
def get_subject(
    subject_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Subject:
    subject = db.get(Subject, subject_id)
    if subject is None or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Subject not found")
    return subject


@router.patch("/{subject_id}", response_model=SubjectOut)
def update_subject(
    subject_id: str,
    payload: SubjectCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Subject:
    subject = db.get(Subject, subject_id)
    if subject is None or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Subject not found")
    subject.name = payload.name
    subject.description = payload.description
    subject.department_id = payload.department_id
    db.commit()
    db.refresh(subject)
    return subject


@router.delete("/{subject_id}", response_model=SubjectOut)
def archive_subject(
    subject_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Subject:
    subject = db.get(Subject, subject_id)
    if subject is None or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Subject not found")
    subject.status = "archived"
    db.commit()
    db.refresh(subject)
    return subject
