"""Time helpers that tolerate SQLite's naive datetimes."""

from __future__ import annotations

from datetime import datetime, timezone


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def is_due(value: datetime | None) -> bool:
    if value is None:
        return False
    if value.tzinfo is None:
        return value <= utcnow().replace(tzinfo=None)
    return value <= utcnow()
