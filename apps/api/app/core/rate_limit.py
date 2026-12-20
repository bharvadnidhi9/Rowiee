from __future__ import annotations

import threading
import time
from typing import Optional


class InMemoryRateLimiter:
    """Concurrency-safe fixed-window limiter, scoped per user and endpoint."""

    def __init__(self) -> None:
        self._events: dict[str, list[float]] = {}
        self._lock = threading.Lock()

    def check(self, key: str, limit: int = 30, window_seconds: int = 60, now: Optional[float] = None) -> bool:
        current = time.monotonic() if now is None else now
        with self._lock:
            events = [t for t in self._events.get(key, []) if current - t < window_seconds]
            if len(events) >= limit:
                self._events[key] = events
                return False
            events.append(current)
            self._events[key] = events
            return True

    def reset(self, key: str | None = None) -> None:
        with self._lock:
            if key is None:
                self._events.clear()
            else:
                self._events.pop(key, None)


ai_rate_limiter = InMemoryRateLimiter()
