"""Dashboard and analytics endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import User
from app.schemas.dto import DashboardOut, MasteryOut
from app.services.analytics import dashboard
from app.services.auth import get_current_user
from app.services.ownership import all_user_topics
from app.services.learning import mastery_for, mastery_score
from app.services.ownership import owned_topic

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/dashboard", response_model=DashboardOut)
def get_dashboard(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardOut:
    return dashboard(db, user, user.display_name)


@router.get("/mastery", response_model=list[MasteryOut])
def get_mastery(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[MasteryOut]:
    result = []
    for topic in all_user_topics(db, user):
        mastery = mastery_for(db, user, topic.id)
        result.append(
            MasteryOut(
                topic_id=topic.id,
                title=topic.title,
                score=mastery_score(mastery),
                evidence_count=len(mastery.evidence),
                needs_revision=False,
            )
        )
    return result
