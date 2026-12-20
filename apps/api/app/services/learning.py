"""Pure learning-engine rules.

Everything in this module is deterministic and side-effect free so the rules can
be property-tested independently of FastAPI and SQLAlchemy.
"""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, Iterable
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

QUALIFYING_EVENT_TYPES = {
    "topic_completed",
    "quiz_submitted",
    "session_completed",
    "mistake_revised",
}
REVISION_MASTERY_BUMP = 0.05
MIN_QUIZ_ANSWERS_FOR_STREAK = 3


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return max(low, min(high, float(value)))


def score_percent(correct: int, total: int) -> float:
    if total <= 0:
        return 0.0
    return round(clamp(correct / total) * 100.0, 2)


def mastery_after_quiz(old: float, score_fraction: float) -> float:
    """new = clamp(0.7*old + 0.3*score_fraction)."""
    return round(clamp(0.7 * clamp(old) + 0.3 * clamp(score_fraction)), 6)


def mastery_after_revision(old: float, bump: float = REVISION_MASTERY_BUMP) -> float:
    """A revision adds a small fixed bump, capped at 1."""
    return round(clamp(clamp(old) + max(0.0, float(bump))), 6)


def timezone_of(name: str | None) -> ZoneInfo:
    try:
        return ZoneInfo(name or "UTC")
    except (ZoneInfoNotFoundError, ValueError):
        return ZoneInfo("UTC")


def to_utc_naive(value: datetime, tz_name: str | None = None) -> datetime:
    """Normalize a datetime to naive UTC for storage and comparison.

    Naive inputs are interpreted as wall-clock time in the user's timezone.
    Ambiguous DST times resolve with fold=0; nonexistent times are normalized by
    ZoneInfo in the same way Python's datetime does.
    """
    if value.tzinfo is None:
        aware = value.replace(tzinfo=timezone_of(tz_name))
    else:
        aware = value
    return aware.astimezone(timezone.utc).replace(tzinfo=None)


def local_day(created_at: datetime, tz_name: str | None = None) -> date:
    """Convert a stored naive-UTC timestamp to the user's local calendar day."""
    if created_at.tzinfo is None:
        aware = created_at.replace(tzinfo=timezone.utc)
    else:
        aware = created_at
    return aware.astimezone(timezone_of(tz_name)).date()


def overlaps(start_a: datetime, end_a: datetime, start_b: datetime, end_b: datetime) -> bool:
    """Half-open interval overlap: [start, end). End may cross midnight."""
    return start_a < end_b and start_b < end_a


def normalize_window(
    start: datetime,
    end: datetime,
    tz_name: str | None = None,
) -> tuple[datetime, datetime]:
    start_utc = to_utc_naive(start, tz_name)
    end_utc = to_utc_naive(end, tz_name)
    if end_utc <= start_utc:
        raise ValueError("planned_end must be after planned_start")
    return start_utc, end_utc


def event_value(event: Any, key: str, default: Any = None) -> Any:
    if isinstance(event, dict):
        return event.get(key, default)
    return getattr(event, key, default)


def is_qualifying_event(event: Any) -> bool:
    """Opening the app and trivial repeated actions never count."""
    event_type = str(event_value(event, "event_type", ""))
    payload = event_value(event, "payload", {}) or {}
    if event_type == "topic_completed":
        return payload.get("knowledge_check") is True
    if event_type == "quiz_submitted":
        try:
            return int(payload.get("answer_count", 0)) >= MIN_QUIZ_ANSWERS_FOR_STREAK
        except (TypeError, ValueError):
            return False
    return event_type in {"session_completed", "mistake_revised"}


def qualifying_days(events: Iterable[Any], tz_name: str | None = None) -> set[date]:
    days: set[date] = set()
    for event in events:
        if not is_qualifying_event(event):
            continue
        day = event_value(event, "local_date")
        if day is None:
            created_at = event_value(event, "created_at")
            if created_at is None:
                continue
            day = local_day(created_at, tz_name)
        days.add(day)
    return days


def streak_from_days(days: Iterable[date], today: date) -> dict[str, Any]:
    """Current streak through today, or through yesterday if today is not done yet."""
    unique = set(days)
    if not unique:
        return {"current": 0, "longest": 0, "days": []}

    anchor = today if today in unique else today - timedelta(days=1)
    current = 0
    cursor = anchor
    while cursor in unique:
        current += 1
        cursor -= timedelta(days=1)

    longest = 0
    run = 0
    previous: date | None = None
    for day in sorted(unique):
        run = run + 1 if previous is not None and day == previous + timedelta(days=1) else 1
        longest = max(longest, run)
        previous = day

    return {"current": current, "longest": longest, "days": sorted(day.isoformat() for day in unique)}


def summarize_events(events: Iterable[Any]) -> dict[str, int]:
    """Counts are always a pure recomputation from raw ActivityEvents."""
    counts: dict[str, int] = {}
    for event in events:
        event_type = str(event_value(event, "event_type", ""))
        counts[event_type] = counts.get(event_type, 0) + 1
    return counts


def weak_topics(mastery_rows: Iterable[Any], threshold: float = 0.5) -> list[dict[str, Any]]:
    weak: list[dict[str, Any]] = []
    for row in mastery_rows:
        value = clamp(event_value(row, "mastery", 0.0))
        if value < threshold:
            weak.append(
                {
                    "topic_id": event_value(row, "topic_id"),
                    "topic_name": event_value(row, "topic_name", ""),
                    "mastery": value,
                }
            )
    return sorted(weak, key=lambda item: item["mastery"])
