from fastapi import APIRouter, Depends
from app.core.auth import get_current_user
from app.models.entities import User
from app.schemas.dto import UserOut

router = APIRouter(tags=["me"])

@router.get("/api/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
