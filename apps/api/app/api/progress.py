from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.entities import (
    ActivityEvent,
    Mistake,
    Topic,
    TopicMastery,
    User,
    utcnow,
)
from app.schemas.learning_dto import ActivityOut, MasteryOut, ProgressSummaryOut, StreakOut
from app.services.learning import (
    local_day,
    qualifying_days,
    streak_from_days,
    summarize_events,
    weak_topics,
)

router = APIRouter(prefix="/api/progress", tags=["progress"])


def _topic_names(db: Session, user_id: str) -> dict[str, str]:
    rows = db.scalars(select(Topic).where(Topic.user_id == user_id)).all()
    return {row.id: row.name for row in rows}


def _mastery_rows(db: Session, user_id: str) -> list[MasteryOut]:
    names = _topic_names(db, user_id)
    rows = db.scalars(
        select(TopicMastery).where(TopicMastery.user_id == user_id).order_by(TopicMastery.mastery)
    ).all()
    return [
        MasteryOut.model_validate(
            {**row.__dict__, "topic_name": names.get(row.topic_id, "")}
        )
        for row in rows
    ]


@router.get("/summary", response_model=ProgressSummaryOut)
def summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    events = list(
        db.scalars(
            select(ActivityEvent).where(ActivityEvent.user_id == user.id)
        ).all()
    )
    counts = summarize_events(events)
    days = qualifying_days(events, user.timezone)
    streak_data = streak_from_days(days, local_day(utcnow(), user.timezone))
    mastery_rows = _mastery_rows(db, user.id)
    values = [row.mastery for row in mastery_rows]
    average = round(sum(values) / len(values), 6) if values else 0.0
    weak = weak_topics([row.model_dump() for row in mastery_rows])

    new_mistakes = list(
        db.scalars(
            select(Mistake).where(
                Mistake.user_id == user.id,
                Mistake.status == "new",
            )
        ).all()
    )
    suggestions: list[dict] = [
        {
            "type": "mistake",
            "id": mistake.id,
            "label": "Review a new mistake",
        }
        for mistake in new_mistakes[:10]
    ]
    suggestions.extend(
        {"type": "weak_topic", "id": item["topic_id"], "label": item["topic_name"]}
        for item in weak
    )

    return ProgressSummaryOut(
        total_events=len(events),
        qualifying_days=len(days),
        topics_completed=counts.get("topic_completed", 0),
        quizzes_submitted=counts.get("quiz_submitted", 0),
        sessions_completed=counts.get("session_completed", 0),
        mistakes_revised=counts.get("mistake_revised", 0),
        average_mastery=average,
        weak_topics=weak,
        revision_suggestions=suggestions,
        streak=StreakOut.model_validate(streak_data),
    )


@router.get("/activity", response_model=list[ActivityOut])
def activity(
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    names = _topic_names(db, user.id)
    rows = db.scalars(
        select(ActivityEvent)
        .where(ActivityEvent.user_id == user.id)
        .order_by(ActivityEvent.created_at.desc())
        .limit(limit)
    ).all()
    out: list[ActivityOut] = []
    for row in rows:
        data = row.__dict__
        day = row.local_date or local_day(row.created_at, user.timezone)
        out.append(
            ActivityOut.model_validate(
                {
                    **data,
                    "topic_name": names.get(row.topic_id, ""),
                    "local_date": day,
                }
            )
        )
    return out


@router.get("/mastery", response_model=list[MasteryOut])
def mastery(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _mastery_rows(db, user.id)


@router.get("/streak", response_model=StreakOut)
def streak(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    events = list(
        db.scalars(select(ActivityEvent).where(ActivityEvent.user_id == user.id)).all()
    )
    days = qualifying_days(events, user.timezone)
    return StreakOut.model_validate(
        streak_from_days(days, local_day(utcnow(), user.timezone))
    )
