# DECISIONS

- 2026-12-20: Use `rebuild/rowiee-v2` branch; tag `legacy-pre-rebuild` created on prior HEAD. Old `backend/` and `web/static` kept in tree but not used by new monorepo.
- 2026-12-20: Monorepo uses `apps/api` (FastAPI) and `apps/web` (Next.js). Docker Compose provides Postgres (pgvector image) for local dev; SQLite fallback not used (spec requires Postgres).
- 2026-12-20: `GEMINI_MODEL` default set via env; actual model verified at runtime when key exists. No key present in env => AI features show setup state.
- 2026-12-20: On Windows dev, provide `scripts/doctor.ps1` + `make` targets where possible; primary verified path is docker compose + uvicorn + next dev.
