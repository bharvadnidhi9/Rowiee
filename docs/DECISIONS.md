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
