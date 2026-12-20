from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.entities import ActivityEvent, utcnow
from app.services.learning import local_day


def record_event(
    db: Session,
    *,
    user_id: str,
    event_type: str,
    topic_id: str | None = None,
    payload: dict | None = None,
    tz_name: str | None = "UTC",
) -> ActivityEvent:
    created_at = utcnow()
    event = ActivityEvent(
        user_id=user_id,
        topic_id=topic_id,
        event_type=event_type,
        payload=payload or {},
        local_date=local_day(created_at, tz_name),
        created_at=created_at,
    )
    db.add(event)
    return event
