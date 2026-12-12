"""Simple in-process rate limiting for the development server.

This is deliberately process-local. A multi-worker production deployment
must replace it with a shared store (for example Redis) — documented in ADR-0006.
"""

from __future__ import annotations

import time
from collections import defaultdict

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, limit: int = 120, window_seconds: int = 60) -> None:
        super().__init__(app)
        self.limit = limit
        self.window = window_seconds
        self.hits: dict[str, list[float]] = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        host = request.client.host if request.client else "unknown"
        key = f"{host}:{request.url.path}"
        now = time.monotonic()
        recent = [stamp for stamp in self.hits[key] if now - stamp < self.window]
        if len(recent) >= self.limit:
            return JSONResponse(status_code=429, content={"detail": "Rate limit exceeded"})
        recent.append(now)
        self.hits[key] = recent
        for old_key, stamps in list(self.hits.items()):
            if all(now - stamp >= self.window for stamp in stamps):
                del self.hits[old_key]
        return await call_next(request)
