from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.db.session import get_db
from app.models.entities import User
from app.schemas.dto import RegisterIn, LoginIn, UserOut
from app.core.auth import hash_password, verify_password, create_access_token, get_current_user
from app.core.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserOut)
def register(payload: RegisterIn, response: Response, db: Session = Depends(get_db)):
    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=payload.email.lower(), password_hash=hash_password(payload.password), name=payload.name.strip(), timezone=payload.timezone or "UTC")
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id)
    response.set_cookie("rowiee_token", token, httponly=True, samesite="lax", secure=False, max_age=settings.access_token_expire_minutes*60, path="/")
    return user


@router.post("/login", response_model=UserOut)
def login(payload: LoginIn, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user.id)
    response.set_cookie("rowiee_token", token, httponly=True, samesite="lax", secure=False, max_age=settings.access_token_expire_minutes*60, path="/")
    return user


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie("rowiee_token", path="/")
    return {"ok": True}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
