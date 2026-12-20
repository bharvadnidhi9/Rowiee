# DECISIONS

- 2026-12-20: Use `rebuild/rowiee-v2` branch; tag `legacy-pre-rebuild` created on prior HEAD. Old `backend/` and `web/static` kept in tree but not used by new monorepo.
- 2026-12-20: Monorepo uses `apps/api` (FastAPI) and `apps/web` (Next.js). Docker Compose provides Postgres (pgvector image) for local dev; SQLite fallback not used (spec requires Postgres).
- 2026-12-20: `GEMINI_MODEL` default set via env; actual model verified at runtime when key exists. No key present in env => AI features show setup state.
- 2026-12-20: On Windows dev, provide `scripts/doctor.ps1` + `make` targets where possible; primary verified path is docker compose + uvicorn + next dev.
- 2026-12-20 (G2): Store extracted source text on `sources.extracted_text` so the review pane can show it without reopening the stored file.
- 2026-12-20 (G2): Chunks deliberately overlap by 150 chars; exact reconstruction uses stored `char_start`/`char_end` rather than concatenation.
- 2026-12-20 (G2): Postgres full-text search uses a generated `tsvector` column plus GIN index; a Python token-overlap fallback exists only for SQLite tests.
- 2026-12-20 (G2): Structure generation retries Gemini once, then falls back to the deterministic heuristic parser; the returned `method` is always explicit.
- 2026-12-20 (G2): OCR uses Gemini vision when a key exists, local Tesseract when installed, and otherwise returns a clear 422 setup error.
- 2026-12-20 (G3): Use an in-process per-user fixed-window rate limiter (30/min per AI endpoint); a multi-worker production deployment should swap it for Redis, documented as a limitation.
- 2026-12-20 (G3): Chat persists the user message immediately but only persists the assistant message after a successful, non-empty stream, preventing fake or partial answers from becoming history.
- 2026-12-20 (G3): SSE sends `Cache-Control: no-cache, no-transform` and `X-Accel-Buffering: no`. Backend incremental delivery is verified by timing assertions; Next.js proxy SSE remains unverified until a real key is available.
- 2026-12-20 (G3): Quiz and summarize fall back to all in-scope chunks when ranked retrieval has no token matches, so generation works on a newly uploaded syllabus without inventing content.
- 2026-12-20 (G4): Store session times as UTC but interpret naive client input in the user's timezone; this makes DST and midnight-crossing overlap checks deterministic.
- 2026-12-20 (G4): Unanswered questions count as incorrect in scoring but do not create Mistake rows, because a Mistake represents an actual wrong answer. Quiz streak events require at least 3 submitted answers.
- 2026-12-20 (G4): Double-submit is idempotent rather than a hard 409 on repeats, so a retry or double-click cannot create duplicate mistakes/events. A process mutex protects single-worker deployments; multi-worker Redis/DB locking is a documented limitation.
- 2026-12-20 (G4): A Mistake can toggle back to `new`, but its revision event and mastery bump are awarded only once, preventing streak farming by repeated toggles.
- 2026-12-20 (G4): Added assessment timer fields via migration a1b2c3d4e5f6 instead of storing timer state only in the browser, so expiry is server-enforced.
