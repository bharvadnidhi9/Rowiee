# ROWIEE: Agent Rules

## Product
ROWIEE is an AI-powered personal teacher and adaptive learning platform.
Philosophy: "From AI that gives answers to AI that helps people actually learn."
It teaches, practices, evaluates, finds weaknesses, and drives revision.

Three learning environments:
1. DDCET Preparation (Gujarat Diploma-to-Degree Common Entrance Test): subjects, chapters, topics, practice, mock tests.
2. AI, ML and Computer Science: AI, ML, DL, programming, DSA, CS fundamentals, LLMs, RAG, agentic AI, projects.
3. Philosophy and Critical Thinking: logic, argument analysis, thought experiments, reflection.

Repo: https://github.com/bharvadnidhi9/Rowiee
Dev branch: `redesign/web-first-rowiee` (never commit to `main`)

## Working method (mandatory)
1. Inspect before modifying. Read the README, existing code, and git branches first.
2. Reuse existing backend logic and project work. Do not blindly delete or rewrite.
3. Build incrementally, one milestone at a time. Do not build everything in one pass.
4. Keep the app runnable after every milestone.
5. Run the app and verify it. Never claim something works unless you ran it.
6. Never fabricate test results, screenshots, or "it works" claims. If you could not run something, say so.
7. Avoid unnecessary dependencies. Ask before changing the approved stack or product direction.
8. Ask before any destructive action (deleting directories, rewriting history, dropping data).
9. If a technical decision is unclear, pick the strongest practical option and explain the trade-off in two lines.

## Phases
- **Phase A: Functional frontend** with realistic mock data and local persistence. STOP at the M6 checkpoint for my review. Do not start backend integration before I approve.
- **Phase B: Full-stack integration** (FastAPI, PostgreSQL, Gemini, adaptive learning, RAG). Replace mocks gradually. Preserve the existing UI. Do not break working features.

## Target stack
Frontend: Next.js (App Router), React, TypeScript strict, Tailwind CSS, shadcn/ui, Framer Motion (restrained), Recharts, TanStack Query, React Hook Form + Zod.
Backend: Python, FastAPI, Pydantic, SQLAlchemy, Alembic, Pytest.
Database: PostgreSQL + pgvector (for future RAG).
AI: Gemini first, behind a provider abstraction (so other providers can be added). A clearly labelled mock provider remains for local dev.
Testing: Playwright (E2E), Pytest, ESLint, `tsc --noEmit`.
Infra: Git/GitHub, Docker Compose where useful, GitHub Actions CI where practical.

## Design system (hybrid, already approved)
- Dashboard and learning pages: LIGHT academic UI. White/soft neutral backgrounds, restrained blue and violet accents, clear typography, consistent spacing, structured cards, subtle borders and shadows, professional charts.
- AI Teacher workspace (`/teacher`): DARK focused UI. Deep neutral background, strong reading contrast, distinct user vs AI messages, good code blocks, prominent but restrained input.
- Global: no generic "AI dashboard" look, no neon, no heavy gradients, no pointless animation, no overcrowding. Consistent components. Hover/active/disabled/focus states everywhere. Keyboard accessible. Mobile layouts must be genuinely usable.
- Goal: a serious, premium learning product.

## Pages and routes (all required)
- `/dashboard`: welcome, current goal, today's plan, progress, continue learning, recent topics, weekly challenge, upcoming sessions, quick AI Teacher access, stats.
- `/learning-paths` (+ nested routes): three environments, each with its own visual identity; open environment, browse subjects/categories, view topics, select topic, start learning.
- `/teacher`: MOST IMPORTANT. Four modes: Beginner, Professor, Socratic, Exam. Conversation history sidebar, new chat, mode selector, learning context, input, send, clear, suggested prompts, formatted responses, code blocks, loading and error states.
- `/planner`: daily and weekly schedule, sessions, goals, add/edit/delete/complete.
- `/practice`: quick practice, topic tests, subject tests, mock exams, question navigation, MCQs, timer, submit, result screen, correct/incorrect review.
- `/mistakes`: incorrect questions, related topic, explanation, date, revision status, mark revised, filter and search.
- `/challenges`: current challenge, category, difficulty, instructions, deadline, start, submit, result. Covers all three environments.
- `/progress`: learning time, topics completed, accuracy, activity chart, weekly progress, subject progress, strengths, weak concepts, revision recommendations. Use Recharts.
- `/my-space`: saved lessons, notes, bookmarks, history, conversations, profile, preferences, data export.
Navigation: sidebar (collapsible), responsive mobile nav, active states, page titles, breadcrumbs where useful, profile/settings access.

## Functionality rules
- NO DEAD BUTTONS. Every interactive element has a real action. If something is not built, show an honest placeholder explaining what is planned. No fake success messages.
- Phase A persistence: use a clean mock persistence layer (localStorage or equivalent) so refresh does not erase user-created demo data (sessions, notes, results, progress). Keep mock data and business logic separated from UI so backend swap-in is easy (use a service/repository layer).
- Mock AI Teacher must be clearly labelled as mock. It must still behave per teaching mode (Socratic asks questions and gives hints, Exam is exam-oriented, Beginner simplifies, Professor goes deep).
- Demo data must be clearly labelled as demo data. Never present fabricated stats as real user achievements.
- Study streak counts REAL learning only (completed lesson + knowledge check, meaningful assessment, planned revision, challenge milestone). Do NOT count opening the site, refreshing, empty messages, or trivial repeated actions. Model it as activity events.
- Every page needs loading, empty, success, and error states.

## Backend and AI rules (Phase B)
- All AI calls go through the FastAPI backend. Never call Gemini from the browser.
- NEVER expose API keys in browser JS, frontend env vars, commits, docs, or logs.
- NEVER commit `.env`. `.env.example` has placeholders only. Check `.gitignore`.
- Needed: provider abstraction, mode-specific system prompts, domain context, conversation history, input validation, rate limiting, token/usage limits, error handling.
- Use Alembic migrations and proper relational models (avoid dumping everything into JSON).
- Entities: User, LearningDomain, Subject, Chapter, Topic, LearningGoal, StudySession, Lesson, Conversation, Message, Assessment, Question, AssessmentAttempt, Mistake, Challenge, ChallengeAttempt, LearningActivity, TopicMastery, Note, Bookmark, Document, DocumentChunk.
- RAG is a PLANNED feature. Do not claim it works until tested end to end (upload, extract, chunk, embed, pgvector, retrieve, build context, generate, cite sources).

## Testing rules
Run before every commit: `tsc --noEmit`, ESLint, relevant Playwright tests, and Pytest once the backend is involved. Do not mark anything as passed without executing it. Fix critical issues before moving to the next milestone.

Required E2E journeys:
1. Dashboard to Learning Paths to Select Topic to AI Teacher.
2. Planner: Add Session, Complete Session, Progress updates.
3. Practice: Start Test, Answer, Submit, View Results.
4. Mistake Notebook: Review, Mark Revised.
5. AI Teacher: Select Mode, Send Message, Receive Response.
6. My Space: Create Note, Save, Refresh, Verify persistence.

Also check: responsive layouts (desktop/tablet/mobile), form validation, error states, no major console errors.

## Git rules
- Work only on `redesign/web-first-rowiee`. Never force-push. Never rewrite remote history. Never touch `main`.
- Commit after each meaningful unit of work. Conventional commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`.
- Before each commit: review the diff, run checks, remove debug code and temp files, scan for secrets, stage only relevant files.
- After pushing: run `git log -1 --stat` and `git status`, report the commit hash and branch URL.
- No empty commits, no backdating, no artificial activity. Every commit is real work.
- If push fails (auth/permissions): do NOT claim success. State the exact error, keep work local, give me the push commands.

## Documentation rules
Maintain `docs/DAILY_DEVELOPMENT_LOG.md`. Per session record: date, phase, features, files changed, tests run, results, known issues, next tasks, commit hash.
Keep `README.md` current: overview, stack, folder structure, setup, env vars, run commands, test commands, implementation status, known limitations. Docs must match the real code.

## Preview rules
- Always give exact commands to run the app and the local URL (normally http://localhost:3000).
- Use Playwright to capture REAL screenshots of the running app into `docs/screenshots/` (dashboard, learning paths, teacher, planner, practice, progress, my-space).
- If browser automation is unavailable, say so clearly. Never fake screenshots.

## Response style
Be concise. After each task report: what changed, what was tested (with real results), what is broken or missing, and the suggested next step.
