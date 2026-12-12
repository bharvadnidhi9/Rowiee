"""Registration, login and profile preference endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Department, LearnerProfile, User, UserPreferences
from app.schemas.dto import (
    LearnerProfileOut,
    LoginRequest,
    PreferencesOut,
    PreferencesUpdate,
    RegisterRequest,
    TokenResponse,
    UserOut,
)
from app.services.auth import create_access_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

SEED_DEPARTMENTS = (
    ("competitive_exam", "Competitive Examination", "Syllabus-based exam preparation"),
    ("ai_ml_cs", "AI, ML & Computer Science", "Programming, AI/ML and CS fundamentals"),
    ("personal_philosophy", "Personal Philosophy", "Critical thinking, logic and ethics"),
)


def seed_departments(db: Session) -> None:
    if db.scalar(select(Department).limit(1)) is None:
        for code, name, description in SEED_DEPARTMENTS:
            db.add(Department(code=code, name=name, description=description))
        db.commit()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    if db.scalar(select(User).where(User.email == payload.email.lower())) is not None:
        raise HTTPException(status_code=409, detail="Email is already registered")

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        display_name=payload.display_name,
    )
    db.add(user)
    db.flush()
    db.add(
        UserPreferences(
            user_id=user.id,
            learning_goals=payload.learning_goals,
            preferred_style=payload.preferred_style,
            daily_minutes=payload.daily_minutes,
        )
    )
    db.add(LearnerProfile(user_id=user.id, preferred_style=payload.preferred_style))
    seed_departments(db)
    db.commit()
    return TokenResponse(access_token=create_access_token(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return TokenResponse(access_token=create_access_token(user))


@router.post("/refresh", response_model=TokenResponse)
def refresh(user: User = Depends(get_current_user)) -> TokenResponse:
    """Issue a fresh token for an already authenticated session."""
    return TokenResponse(access_token=create_access_token(user))


@router.post("/logout")
def logout(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Revoke all tokens issued before this call by bumping the token version."""
    user.token_version += 1
    db.commit()
    return {"status": "logged_out"}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)) -> User:
    return user


@router.get("/preferences", response_model=PreferencesOut)
def get_preferences(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserPreferences:
    prefs = db.scalar(select(UserPreferences).where(UserPreferences.user_id == user.id))
    if prefs is None:
        raise HTTPException(status_code=404, detail="Preferences not found")
    return prefs


@router.put("/preferences", response_model=PreferencesOut)
def update_preferences(
    payload: PreferencesUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserPreferences:
    prefs = db.scalar(select(UserPreferences).where(UserPreferences.user_id == user.id))
    if prefs is None:
        raise HTTPException(status_code=404, detail="Preferences not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(prefs, field, value)
    db.commit()
    db.refresh(prefs)
    return prefs


@router.get("/profile", response_model=LearnerProfileOut)
def get_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LearnerProfile:
    profile = db.scalar(select(LearnerProfile).where(LearnerProfile.user_id == user.id))
    if profile is None:
        raise HTTPException(status_code=404, detail="Learner profile not found")
    return profile
