# Rowiee

**Personal AI Teacher & Adaptive Learning System — Web V1**

Rowiee is a personal AI learning companion that teaches a learner through structured lessons, quizzes, revision and weekly challenges. It keeps a structured model of what the learner knows, what they struggle with, and what should be taught next.

> Status: **Web V1 implemented**. The FastAPI backend implements auth, syllabus handling, teaching, assessment, adaptivity and challenges. The responsive web frontend (Next.js source + static HTML/JS) provides all primary pages without requiring a traditional login screen. Voice and advanced multimedia remain V1.x. No live AI provider keys were configured during development; the labelled `local-template` provider was used for verification.

## Problem statement

General-purpose chat assistants can answer questions but do not reliably remember what a student has learned, verify understanding, schedule revision, or follow a syllabus. Rowiee addresses this by separating teaching, curriculum, assessment, revision and analysis into explicit, testable components backed by a learner profile.

## Product vision

Behave as a combination of a professor, mentor, teaching assistant, examiner and curriculum planner across competitive examinations, AI/ML/computer science, and personal philosophy — with an architecture that supports new subjects without rewriting the app.

## Technology stack

| Layer | Choice | Version |
|-------|--------|---------|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS | 14.2.5 |
| Frontend (static fallback) | HTML5, Tailwind CSS (CDN), vanilla JavaScript | — |
| Backend | Python / FastAPI / Pydantic / SQLAlchemy / Alembic | 3.14 / 0.168.0 / 2.14.3 / 2.1.10 / 1.20.1 |
| Database | PostgreSQL + pgvector (SQLite dev fallback) | pg17 image |
| AI | Provider abstraction; OpenAI and Gemini adapters | Phase 3 |
| Tests | pytest, TypeScript compiler | Phase 0 gates |

## Quick start

### Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Copy .env.example to .env, fill JWT_SECRET_KEY
uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000
```

### Frontend (static — works immediately)
Open `web/static/index.html` in any modern browser. The app connects to the backend at `http://10.42.42.1:8000/api/v1`.

### Frontend (Next.js — requires compatible Node.js)
```powershell
cd web
npm install
npm run dev
```
Note: Next.js build requires Node.js LTS (v20+). Node.js v26 is not compatible with Next.js 14's prerendering on this system.

## Feature status

| Area | V1 intent | Status |
|---|---|---|
| Web frontend | Home, Learning, AI Teacher, Planner, Tests, Challenges, My Space | Implemented (static HTML/JS) |
| FastAPI backend + database | Auth, subjects, progress APIs | Implemented |
| AI teacher | Provider abstraction, typed lessons, history | Implemented (offline fallback verified) |
| Curriculum intelligence | Syllabus upload, extraction, roadmap approval | Implemented |
| Examination centre | Generation, deterministic + rubric evaluation | Implemented |
| Adaptive learning | Mastery evidence, spaced repetition | Implemented |
| Challenge of the Week | Generate, accept, submit, evaluate | Implemented |
| Study streak | Meaningful activity-based streak tracking | Implemented |
| Voice and visuals | STT/TTS, diagrams, video links | Planned (V1.x) |

## Architecture

```mermaid
flowchart TB
    A[Web Browser - Static HTML/JS] -->|HTTPS + JWT| B[FastAPI backend]
    B --> C[Typed services / orchestrator]
    C --> D[Teaching / Curriculum / Assessment / Revision / Challenge / Analyst]
    C --> E[AI provider abstraction]
    E --> F[OpenAI adapter]
    E --> G[Gemini adapter]
    C --> H[(PostgreSQL + pgvector)]
    B --> I[Env-based secrets and usage logs]
```

## Repository structure

```
Rowiee/
├── backend/              # FastAPI backend (Python)
├── web/                  # Web frontend
│   ├── app/              # Next.js App Router source
│   ├── static/           # Static HTML/JS fallback (no build required)
│   └── package.json
├── docs/specs/           # Four specification documents
├── MIGRATION_CHECKLIST.md
├── .env.example
└── README.md
```

## Testing

```powershell
# Backend tests
cd backend
.\.venv\Scripts\Activate.ps1
python -m pytest tests -q

# TypeScript checks (web)
cd web
npx tsc --noEmit
```

## Limitations

- No live OpenAI/Gemini keys configured; `local-template` provider used for offline development
- Next.js build does not work with Node.js v26 on this system; use `web/static/index.html` for immediate testing
- No device run, screenshots, or APK yet (future Android milestone)
- Voice and advanced multimedia are V1.x, not V1

## License

MIT — see LICENSE. Copyright (c) 2026 Nidhi Bharvad.
