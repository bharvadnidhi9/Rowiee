# ADR-0006: Rate limiting

- Status: Accepted
- Date: 2026-12-12

## Context

Both blueprints require API rate limiting. A FastAPI dev server can be protected in-process without adding infrastructure.

## Decision

Use `RateLimitMiddleware` with 120 requests/minute per client IP and path, applied to the whole app. It is a bounded in-memory counter and returns HTTP 429 when exceeded.

## Consequences

Suitable for the single-user development server. It is **not** correct for multi-worker or production deployment because counters are per-process. Replace with a shared store (Redis or an API gateway) before public deployment. A unit test in `tests/test_phase0b.py` verifies the 429 behaviour in isolation.
