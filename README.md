# ROWIEE — AI Personal Teacher

ROWIEE is an empty-first personal learning app. You bring your own syllabus (paste a list or upload PDF/DOCX/TXT), review the proposed structure, then study it with a real Gemini-backed teacher that cites your own material. Mistakes, revision, planner sessions and progress come from activity you actually performed — there is no demo content.

## Current status

| Area | Status | Evidence |
|---|---|---|
| Auth, Spaces/Subjects/Chapters/Topics, tenant isolation | Working | `docs/TEST_REPORT.md` (API 47 tests) |
| Syllabus upload, extraction, review/confirm, chunk search | Working | G2 tests + live smoke |
| AI Teacher chat (SSE), citations, conversations, modes | Working with real Gemini key; setup state without one | G3 mocked tests; no live key verified |
| AI quiz/explain/summarize | Working with key; setup state without one | G3 tests |
| Planner, attempts, mistakes, mastery, streak, progress | Working | G4 tests + live smoke |
| Next.js design system, app shell, all product pages | Working | G5/G6 checks + 72 screenshots |
| Human personas, backend-down recovery, slow-network | Working | G7 Playwright results |
| Live Gemini call and real-key SSE buffering | Not verified (no key configured) | `docs/TEST_REPORT.md` |
| Production-mode LCP/FPS | Not verified (dev-mode only: 5212ms/8 FPS and 1624ms/22 FPS in two runs) | `docs/evidence/G8_HARDENING.txt` |
| Image-capable visual critique | Not performed (model cannot read screenshots) | `docs/evidence/G7_VISUAL_SWEEP.txt` |

## Prerequisites

- Node.js 20+ and npm
- Python 3.11+
- Docker Desktop with Compose (Postgres 16 + pgvector)
- A Gemini API key only if you want live AI answers

## Setup

```powershell
# from repo root
git checkout rebuild/rowiee-v2
Copy-Item apps\api\.env.example apps\api\.env
# edit apps/api/.env and set GEMINI_API_KEY=... (never commit this file)
# optional web override: Copy-Item apps\web\.env.example apps\web\.env.local

# Python environment
cd apps\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..\..

# Web dependencies
cd apps\web
npm install
cd ..\..
```

`GEMINI_MODEL` is an env var (default `gemini-2.0-flash`). The backend verifies available models when a key is present. The key is never exposed to the browser.

## Start everything (single command on Windows)

```powershell
powershell -ExecutionPolicy Bypass -File scripts\dev.ps1
powershell -ExecutionPolicy Bypass -File scripts\doctor.ps1
```

The first command starts Postgres, applies Alembic migrations, starts FastAPI and Next.js. Logs are written to `.dev-api.out.log`, `.dev-api.err.log`, `.dev-web.out.log` and `.dev-web.err.log` (gitignored).

URLs:

- Web: http://127.0.0.1:3000
- API docs: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/health

On macOS/Linux use the equivalent `make dev` / `scripts/doctor.sh` targets from the repository root.

## What works

- Register/sign in; JWT in an httpOnly SameSite cookie; every row scoped by `user_id`.
- Create Spaces and a Subject/Chapter/Topic tree; reorder; bulk paste topics.
- Upload a syllabus with extension + magic-byte + size validation; PDF/DOCX/TXT extraction; OCR unavailable state when no OCR provider/key exists.
- Review the proposed structure (AI or heuristic), edit it, then confirm into the library.
- AI Teacher: conversations, mode switch, streaming SSE answers, source search and clickable citation chips. When no key is configured it shows a setup card — never canned answers.
- Planner sessions with overlap checks, practice quizzes with server-enforced timer, mistake tracking, mastery/streak/progress derived from ActivityEvents.
- Notes, bookmarks, profile, preferences and JSON export.
- Dark/light themes, command palette, connection badge, responsive shell, reduced-motion fallback and lazy 3D hero.

## Tests

```powershell
# API (47 tests)
cd apps\api; .\.venv\Scripts\python.exe -m pytest -q

# Web unit/design/contract tests (12 tests)
cd apps\web; npm run test
npm run typecheck
npm run lint
npm run build

# E2E (requires running stack)
cd apps\web
npx playwright test
```

Evidence and real counts are in `docs/TEST_REPORT.md`; screenshots are in `docs/screenshots/`.

## Known limitations

- No live Gemini verification was possible because no key was configured. AI behaviour was tested with a mocked provider inside tests only.
- Next.js same-origin SSE through the rewrite was not exercised with a real key; the client parser has an incremental timing/parser test.
- Mutation testing (mutmut/Stryker) was not run; tools are not installed.
- Visual critique by an image-capable model was not performed. Automated design lint, contrast, axe, overflow and screenshot capture did run.
- Dev-mode performance numbers are not a production benchmark.
- `make` is unavailable in the Windows dev environment; `scripts/dev.ps1` and `scripts/doctor.ps1` are the verified equivalents.

## Branch

Work branch: `rebuild/rowiee-v2`. Prior code is preserved at tag `legacy-pre-rebuild`.
