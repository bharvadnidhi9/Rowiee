# Rowiee

**Personal AI Teacher & Adaptive Learning System — Android (V1 development blueprint)**

Rowiee is an Android application that teaches a learner through structured lessons, quizzes, revision and weekly challenges. It keeps a structured model of what the learner knows, what they struggle with, and what should be taught next.

> Status: **V1 workflow implemented end-to-end (Phases 0–7)**. The FastAPI service implements auth, syllabus handling, teaching, assessment, adaptivity and challenges; the Android app is wired to all of these APIs. Voice and advanced multimedia remain V1.x. No live AI provider keys were available during development, so the labelled `local-template` provider was used for verification.

## Problem statement

General-purpose chat assistants can answer questions but do not reliably remember what a student has learned, verify understanding, schedule revision, or follow a syllabus. Rowiee addresses this by separating teaching, curriculum, assessment, revision and analysis into explicit, testable components backed by a learner profile.

## Product vision

Behave as a combination of a professor, mentor, teaching assistant, examiner and curriculum planner across competitive examinations, AI/ML/computer science, and personal philosophy — with an architecture that supports new subjects without rewriting the app.

## Feature status

| Area | V1 intent | Status |
|---|---|---|
| Android navigation + onboarding | Screens and navigation shell | Implemented |
| FastAPI backend + database | Auth, subjects, progress APIs | Implemented |
| AI teacher | Provider abstraction, typed lessons, history | Implemented (offline fallback verified) |
| Curriculum intelligence | Syllabus upload, extraction, roadmap approval | Implemented |
| Examination centre | Generation, deterministic + rubric evaluation | Implemented |
| Adaptive learning | Mastery evidence, spaced repetition | Implemented |
| Challenge of the Week | Generate, accept, submit, evaluate | Implemented |
| Voice and visuals | STT/TTS, diagrams, video links | Planned (Phase 8 / V1.x) |

## Architecture

```mermaid
flowchart TB
    A[Android app - Expo SDK 58] -->|HTTPS + JWT| B[FastAPI backend]
    B --> C[Typed services / orchestrator]
    C --> D[Teaching / Curriculum / Assessment / Revision / Challenge / Analyst]
    C --> E[AI provider abstraction]
    E --> F[OpenAI adapter]
    E --> G[Gemini adapter]
    C --> H[(PostgreSQL + pgvector)]
    B --> I[Env-based secrets and usage logs]
```

Rules enforced by the architecture:

- The Android app holds no provider API keys.
- Business logic lives in `services/`, not in API routes.
- AI calls return typed Pydantic structures and log token usage.
- Uploaded documents and retrieved content are treated as untrusted data.

## Technology stack

| Layer | Choice | Version (Phase 0) |
|---|---|---|
| Mobile | Expo / React Native / Expo Router / TypeScript | SDK 58.1.3, RN 0.88.2, React 19.3.0 |
| Backend | Python / FastAPI / Pydantic / SQLAlchemy / Alembic | 3.14 / 0.168.0 / 2.14.3 / 2.1.10 / 1.20.1 |
| Database | PostgreSQL + pgvector (SQLite dev fallback) | pg17 image |
| AI | Provider abstraction; OpenAI and Gemini adapters | Phase 3 |
| Tests | pytest, TypeScript compiler, Expo Doctor | Phase 0 gates |

Versions are pinned in `apps/android/package.json` and `backend/requirements.txt`; verify compatibility again when upgrading.

## Screenshots

Pending — no device build or screenshots have been produced yet.

## Installation

Prerequisites: Git, Node **26+**, Python **3.14**, and (for the database) Docker Desktop. Android tooling requires JDK 21 for Gradle; the environment currently exposes JDK 25 via Android Studio, which may need adjusting before the first device build.

```bash
git clone <repository-url> Rowiee
cd Rowiee

# Backend
python -m venv backend/.venv
backend/.venv/Scripts/activate        # Windows PowerShell
pip install -r backend/requirements.txt

# Frontend
cd apps/android
npm install
cd ../..

# Environment
cp .env.example .env                  # then fill real local values
```

On Windows PowerShell, use `Copy-Item .env.example .env` if `cp` is unavailable.

## Environment setup

- Copy `.env.example` to `.env`; never commit the filled file.
- Generate `JWT_SECRET_KEY` with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
- Provider keys are optional in Phase 0 and must never be placed in `apps/android`.
- For Postgres: start Docker Desktop, run `docker compose up -d db`, and set `DATABASE_URL` to the Postgres URL in `.env`. Without it, the dev SQLite fallback is used.

## Development

```bash
# Backend API
uvicorn app.main:app --app-dir backend --reload --port 8000

# Android app
cd apps/android && npx expo start --android
```

Routes live in `apps/android/src/app/` (Expo Router). Non-route code lives in `apps/android/src/{components,constants,services,store}`.

## Testing

```bash
python scripts/check_no_secrets.py
python -m pytest backend/tests -q
cd apps/android
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

Report actual command output; do not claim a check passed without running it. Device/APK builds are tracked as Phase 9.

## Roadmap

Phase 0 foundation → Phase 1 Android foundation → Phase 2 backend/database → Phase 3 AI teacher → Phase 4 curriculum → Phase 5 exams → Phase 6 adaptive learning → Phase 7 challenges → Phase 8 multimedia → Phase 9 testing and release. Full detail: `docs/development-roadmap.md`.

## Limitations

- No live OpenAI/Gemini calls were made (no keys supplied); the labelled `local-template` provider powers offline development and tests. Set keys in a backend `.env` to use live models.
- No screenshots, device run or APK yet — only typecheck, lint, Expo Doctor and a successful Android Metro bundle export were executed.
- NativeWind is deferred; styling uses theme tokens with StyleSheet.
- Postgres/pgvector was not started (Docker daemon off); SQLite is the dev fallback. Embeddings/RAG are not implemented — the extraction path is deterministic and auditable.
- Voice and advanced multimedia are V1.x, not V1.

## Contribution

See `CONTRIBUTING.md`.

## License

Not selected yet. No open-source claim is made until a license file is added.
