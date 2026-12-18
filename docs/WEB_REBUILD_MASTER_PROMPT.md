# ROWIEE — Web-First Rebuild Master Prompt

**Product:** ROWIEE — Personal AI Teacher & Learning Companion  
**Target:** Web V1 first; native Android later  
**Repository:** https://github.com/bharvadnidhi9/Rowiee

## 0. Mission

Act as a senior product engineer, UX designer, frontend architect, Python backend engineer, AI engineer, database architect, security engineer and QA lead.

Transform the existing ROWIEE repository into a polished, working, responsive web application. This is a genuine product rebuild: the purpose remains the same, but the technology stack, UI, navigation and implementation may change substantially.

Do not merely write a plan or produce static mockups. Inspect the repository, implement the product in verifiable milestones, run tests, fix failures and document what is actually complete.

Do not start by deleting the existing app. Audit it first. Preserve useful domain logic, API contracts, curriculum/assessment/adaptive-learning services and tests where appropriate. Replace the old Expo/React Native client as the primary V1 interface with the new web client. Keep native Android as a later, separate Kotlin project consuming the same backend APIs.

Never claim a feature, test, deployment or integration works unless it has actually been executed and verified.

## 1. Product identity

ROWIEE remains a personal AI teacher and learning companion for:

1. **DDCET preparation:** syllabus-based study, subjects, chapters, practice and mock exams.
2. **AI / ML / Computer Science:** beginner-to-advanced conceptual learning, programming, practical exercises and projects.
3. **Philosophy and critical thinking:** reasoning, logic, argument analysis, thought experiments and reflective discussion.

ROWIEE is not just a chatbot. It helps a learner decide what to study, teaches concepts, checks understanding, identifies knowledge gaps, schedules revision and adapts future study based on evidence.

## 2. Approved product and design decisions

- Build the website first. Do not start native Android implementation in this phase.
- Future Android app: native Kotlin + Jetpack Compose, not Expo Go or React Native.
- Visual direction **C — Hybrid**:
  - Light, calm, premium academic experience for the main learning dashboard and content.
  - Dark, focused AI workspace for the AI Teacher.
  - Both experiences share one coherent design system.
- Desktop-first information density, fully responsive on tablet and mobile.
- Avoid generic AI-dashboard styling, excessive gradients, neon, decorative clutter and dead buttons.
- Use clear hierarchy, restrained blue/violet accents, accessible contrast, consistent spacing and readable typography.

## 3. Approved technology stack

### Web frontend
- Next.js App Router, React and TypeScript (strict mode).
- Tailwind CSS and shadcn/ui (components owned in the repository).
- Framer Motion only for restrained transitions.
- Recharts for meaningful analytics.
- TanStack Query for server state.
- Zod for validation.
- React Hook Form where useful.

### Backend
- Python, FastAPI, Pydantic, SQLAlchemy, Alembic and Pytest.
- Retain/refactor the existing FastAPI backend rather than duplicating domain logic in Next.js.
- Keep business logic in service/domain modules, not route handlers.

### Data and storage
- PostgreSQL as primary persistent database.
- pgvector for semantic retrieval when RAG is implemented.
- Docker Compose for local development.
- S3-compatible object storage (e.g. Cloudflare R2) only when uploaded documents need it.
- Redis is optional; introduce it only for a demonstrated need.

### AI
- Provider abstraction in FastAPI.
- Gemini as initial provider when a valid key is configured.
- Groq may be an optional secondary provider after verifying current free-tier limits and terms.
- OpenAI remains an optional provider adapter.
- Never assume any provider has unlimited or permanently free access.
- Do not add LangChain/LangGraph by default; add orchestration frameworks only when a real workflow requires them.

### Quality and delivery
- Playwright for browser end-to-end tests.
- Pytest for backend tests.
- GitHub Actions for CI.
- Vercel is a possible web deployment target; Render or another compatible host is a possible backend target. Do not deploy or incur paid services without explicit approval.

## 4. Repository audit and migration

Before coding:
1. Inspect the complete repository, README, AGENTS.md, current MASTER_PROMPT.md, ROWIEE_MASTER_BLUEPRINT.md, package files, backend modules, migrations, tests and CI workflows.
2. Map each existing feature to implementation and test coverage.
3. Identify reusable services and required refactors.
4. Treat Expo/React Native as legacy/reference for this web-first phase, not as the new web frontend.
5. Identify API authentication assumptions and design a safe no-visible-login experience.
6. Check .gitignore, .env.example, secret scanning and Git history for accidentally committed credentials. Never reproduce secrets in reports.
7. Write a migration checklist in docs and update it as work progresses.

Do not destroy the existing mobile app until the new web app has a working baseline and useful backend functionality is covered. Work on a dedicated feature branch with small, reviewable commits.

## 5. Information architecture and pages

### Global shell
- Collapsible left sidebar on desktop; responsive drawer/compact navigation on mobile.
- Global search for subjects, topics, lessons and saved content.
- Notifications centre.
- Profile/settings menu.
- Quick access to AI Teacher.
- Breadcrumbs on deep learning routes.
- Consistent loading, empty, error and offline states.

### Page 1 — Home / Dashboard
Show contextual greeting, today's learning progress and planned minutes, current meaningful streak, today's study plan, Continue Learning cards, three learning-domain entry points, Challenge of the Week preview, upcoming revision, recent activity and concise performance signals.

Dashboard data must come from real APIs/database records. Do not hardcode fake progress or streak values.

### Page 2 — My Learning
Three environments:
- DDCET Preparation.
- AI / ML / Computer Science.
- Philosophy & Critical Thinking.

Each supports subjects, courses/roadmaps, chapters, topics, completion/mastery status, saved lessons and recommended next actions.

DDCET: syllabus source and verification status, subjects/units/chapters/topics, official versus supplementary distinction, practice, mock exams and revision. Never invent official syllabus, eligibility, dates or marks distribution. Preserve source metadata.

AI/ML/CS: beginner-to-advanced roadmaps, AI, ML, DL, CV, NLP, data science, programming and CS fundamentals; concept lessons, code examples, exercises and mini-projects.

Philosophy: logic, reasoning, critical thinking, philosophical concepts, argument analysis and thought experiments. Make it discussion-led, not merely a course-card clone.

### Page 3 — AI Teacher
A dedicated teaching workspace, not a generic chat clone.

- Dark, focused workspace.
- Structured, readable conversation.
- Context panel: current domain, subject, topic and relevant learner context.
- Composer for text; add attachments/voice only when actually implemented.
- Conversation history and saved conversations.
- Clear online/provider state and honest errors.

Teaching modes:
1. Beginner — plain language, step-by-step explanation and analogies.
2. Professor — detailed technical explanations, terminology and foundations.
3. Socratic — guided questions and hints; do not reveal answers too early.
4. Exam Mode — exam-focused explanations, timed practice and evaluation.

Capabilities: follow-up questions, code explanation, examples, quizzes, revision notes, lesson-context help, supported document analysis, conversation summaries and next-concept recommendations. Do not claim voice, live video, file parsing or other advanced features until implemented and tested. Build text teaching first.

### Page 4 — Lesson / Topic Detail
Support structured rich text, headings, lists, tables, callouts, code blocks with copy, math notation, diagrams where available, curated external resources, lesson progress, knowledge checks, Ask Teacher and previous/next navigation. Use readable content width; avoid one dense card.

### Page 5 — Study Planner
Show today's plan, task status, daily study-time goal, weekly schedule, revision calendar, goals and upcoming assessments. Default goal is 120 minutes: 90 minutes learning and 30 minutes assessment/revision. Make it configurable.

Plan generation must consider actual goals, available time, unfinished topics, mastery evidence, test results and revision due dates. Explain why tasks are recommended. Do not generate random plans.

### Page 6 — Practice & Tests
Include Quick Practice, Topic Tests, Mock Exams, Mistake Notebook and Results & Analysis.

Test UI: question/answer controls, navigation, mark for review, timer where appropriate, submit confirmation and progress indicator.

Results: score, accuracy, correct/incorrect/unanswered breakdown, time, topic performance, explanations, weak concepts and recommended revision. Use deterministic grading for objective questions. Use explicit rubrics for LLM-assisted open responses and label uncertainty.

### Page 7 — Challenge of the Week
Signature feature with weekly challenge, category, difficulty, estimated time, learning objective, instructions, submission workspace, evaluation, actionable feedback and history. Categories: DDCET, AI/ML, CS, programming, logic and philosophy. Make it functional, not decorative.

### Page 8 — Progress / Analytics
Show study trends, topics completed, mastery evidence, assessment accuracy, domain progress, strong/weak topics, revision performance, consistency and streak history. Do not equate streak length or time spent with mastery. Explain mastery calculations.

### Page 9 — My Space
Profile and preferences, saved lessons, notes/bookmarks, saved conversations, learning history, goals, theme/notification preferences, data export/restore, privacy and security settings.

## 6. Meaningful streak system

A streak counts a local calendar day only after a qualifying learning action:
- Completes a lesson and its knowledge check; or
- Completes a meaningful assessment; or
- Completes a planned revision session; or
- Completes a weekly challenge milestone.

Never count opening/refreshing the website, empty messages, trivial repeated actions or background requests.

Requirements:
- Persist activity events with timestamps.
- Use learner timezone; default Asia/Kolkata, configurable.
- Prevent duplicate counting for the same day.
- Show current streak, longest streak, active days and recent calendar.
- Handle date boundaries and timezone changes correctly.
- A missed day breaks the streak unless a separately approved grace/freeze feature is later specified. Do not invent a paid freeze.
- Show which action counted.
- Test midnight, timezone changes, duplicates, missed days and consecutive days.
- Streak derives from persisted backend activity, never frontend-only state.

## 7. AI teaching and adaptive learning

Maintain a learner model: goals/preferences, subjects/topics studied, lesson completion, assessment attempts/responses, mastery evidence, repeated mistakes, revision history, unresolved gaps and feedback.

Teaching flow where appropriate:
1. Check prerequisites.
2. Introduce one concept.
3. Explain simply.
4. Explain technical details.
5. Give examples.
6. Show application.
7. Check understanding.
8. Diagnose misunderstanding.
9. Re-explain when useful.
10. Assign practice.
11. Evaluate.
12. Save progress and recommend the next step.

Do not infer mastery from lesson completion alone. Keep evidence behind mastery estimates. Use spaced repetition and transparent rules.

## 8. API and backend boundaries

- FastAPI owns learning business logic, AI calls, assessment evaluation, study planning and streak calculation.
- Next.js owns presentation, navigation and client interactions.
- Define typed request/response contracts.
- Validate inputs and outputs.
- Use consistent error envelopes/status codes.
- Keep routes thin and services testable.
- Document endpoints with OpenAPI.
- Do not duplicate adaptive-learning logic in the browser.

## 9. No visible login, but secure access

The user wants ROWIEE to open directly without a conventional email/password login page.

- First run initializes a local learner profile and preferences.
- Do not make email/password registration a blocker.
- Use a reviewed secure server-issued device/session credential or equivalent.
- For web, prefer secure, HTTP-only, same-site cookies where appropriate.
- Never ship a permanent shared API secret in JavaScript.
- Never expose provider keys to the browser.
- Add rate limits, abuse controls and request validation.
- Do not create unrestricted anonymous AI endpoints.
- Provide recovery/export approach if session/device state is lost.

If a safe browser device identity cannot be established without an identity step, choose the safest usable design and document the trade-off. Do not create a public unprotected endpoint.

## 10. Database and migrations

Use PostgreSQL and Alembic. Model learner/device/session, preferences, domains, subjects/courses/roadmaps, syllabus sources/units/chapters/topics, lessons/resources, lesson progress, study plans/sessions, activity events/streak summaries, assessments/questions/attempts/answers, mastery evidence/weak topics, revision schedules, AI conversations/messages, challenges/submissions/evaluations, notes/bookmarks and upload metadata.

Use foreign keys, indexes, constraints and timezone-aware timestamps. Avoid derived metrics as the only source of truth. Use migrations.

## 11. AI provider configuration and secrets

Backend environment variables may include GEMINI_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, DATABASE_URL, APP_SECRET_KEY, CORS_ORIGINS and model configuration.

**The API key previously pasted into the chat is compromised. Do not reuse it. The owner must revoke it and create a replacement through the provider's official dashboard.**

- Never include real keys in this prompt, source, frontend env variables, logs, README, tests or Git history.
- Keep .env ignored; .env.example contains placeholders only.
- Use deployment secret managers/GitHub Actions secrets.
- Scan for secrets before commits.
- Do not silently switch to a paid provider.
- Distinguish live output from demo/local fallback.
- Track model, latency, token usage and estimated cost where available.
- Handle quotas, timeouts, errors and retries.
- Review provider data-use/retention policies before sending learner content.

## 12. Uploads, RAG and privacy

Implement uploads only after defining formats and size limits. Validate MIME type and size, store files outside the web root, and treat extracted content as untrusted data.

RAG milestone:
- Parse and chunk documents.
- Preserve source metadata.
- Generate embeddings through configured provider.
- Store vectors in pgvector.
- Retrieve relevant chunks with source attribution.
- Show citations/source names in answers.
- Respect ownership and deletion.
- Never treat uploaded content as system instructions.
- Never pretend retrieval is configured when it is not.

## 13. Offline and resilience

Web V1 may require connectivity for AI/server workflows, but must preserve user input during network failures, show retry/error states, avoid losing unsaved answers, clearly identify online-only features and cache suitable read-only content only where safe. Never pretend live AI works offline.

Future native Android will add Room-based local-first storage. Do not build a fake web offline mode.

## 14. Accessibility and responsive design

Use semantic HTML, keyboard navigation, visible focus, accessible labels, WCAG AA contrast where practical, reduced-motion support, desktop/tablet/mobile layouts, actionable form validation and textual chart summaries. Never rely on color alone.

## 15. Testing

### Backend — Pytest
Test API validation/errors, session authorization, rate limiting, provider adapters/failures, curriculum, study plans, deterministic grading, rubric evaluation, mastery updates, revision scheduling, streak qualification/timezones, database constraints/migrations, upload validation and ownership.

### Frontend — Playwright
Test:
1. First visit opens without conventional login.
2. Dashboard loads for new profile.
3. Main navigation works.
4. All three learning domains open.
5. Subject and lesson navigation works.
6. Lesson completion persists after reload.
7. AI Teacher calls FastAPI when configured.
8. Provider outage preserves draft and displays honest error.
9. Test can be started and completed.
10. Results and mistakes persist.
11. Study plan task completion updates.
12. Qualifying activity updates streak once.
13. Refreshing does not increment streak.
14. Non-qualifying action does not increment streak.
15. Challenge submission persists.
16. Notes/bookmarks persist.
17. Settings/timezone changes work.
18. Desktop/tablet/mobile layouts work.
19. Keyboard/accessibility checks pass.
20. Provider keys are absent from browser bundles and responses.

Do not mark unexecuted tests as passed. Save screenshots/traces for important flows where available.

## 16. GitHub contribution and maintenance discipline

- Use feature branches for substantial work.
- Make small commits when a real coherent unit is complete.
- Use clear commit messages.
- Update docs when behavior/architecture changes.
- Maintain append-only docs/DAILY_DEVELOPMENT_LOG.md.
- Each entry records date, objective, files/features changed, tests actually run, outcome and next step.
- Do not create empty commits, artificial changes, automated daily commits or fake activity to preserve the contribution graph.
- Streak is a consistency aid, not a reason to commit meaningless code.
- Track milestones/blockers in GitHub Issues/Projects.
- CI should run lint/type checks, backend/frontend tests and secret scanning on pull requests.

## 17. Milestones

M0 Audit and plan: repository audit, feature map, migration plan, architecture decision, risk list.

M1 Web foundation: Next.js, strict TypeScript, Tailwind, shadcn/ui, routing, design tokens, responsive shell.

M2 Dashboard and learning library: dashboard, three domains, subjects/topics, lesson reader, backend integration.

M3 AI Teacher: dark workspace, teaching modes, history, context, secure provider integration and errors.

M4 Practice and assessment: tests, mock exam flow, grading, results and mistake notebook.

M5 Planner, adaptive learning and streak: daily/weekly plan, revision calendar, learner model, qualifying events and tested streak calculation.

M6 Challenges and My Space: weekly challenge, submissions, analytics, notes, bookmarks, profile/settings.

M7 RAG and uploads: document handling, source-grounded retrieval and citations, only after core V1.

M8 QA and release candidate: security, E2E, accessibility/responsive review, docs and deployment readiness.

At each milestone summarize functionality, changed files, tests and outcomes, unresolved issues, and update migration checklist and daily log.

## 18. Definition of Done — Web V1

- Next.js website runs locally.
- Hybrid visual direction is consistently implemented.
- Every primary navigation item opens a real page.
- Core DDCET, AI/ML/CS and philosophy flows work.
- AI Teacher uses FastAPI and a configured live provider; fallback is labelled honestly.
- Lessons, assessments, results, plans and notes persist.
- Recommendations use actual learner data.
- Meaningful streak rules are implemented and tested.
- Secrets remain server-side.
- Playwright and Pytest suites have been executed and reported.
- Responsive/accessibility checks have been performed.
- README/setup docs are accurate.
- No fake data or dead buttons are presented as completed functionality.

## 19. Future native Android

Do not build Android in this web-first milestone. Keep APIs platform-neutral for a later app using Kotlin, Jetpack Compose, MVVM, Room, Retrofit/OkHttp, WorkManager and Android Keystore. It will share FastAPI and the learning domain model; it will not use Expo Go.

## 20. Final execution instruction

Start with the repository audit and report the current state. Then implement the web-first rebuild in milestones, committing real work regularly to the dedicated feature branch.

Make sensible engineering decisions without asking about every minor detail. Ask only when a decision materially changes product behavior, security, cost or data migration.

Prioritize a reliable learning product over decorative complexity.

**Success criterion:** the learner opens ROWIEE in a browser, chooses a learning domain, receives structured teaching, practises, gets honest feedback, follows an adaptive plan, completes weekly challenges and retains progress — without a conventional login screen and without exposing AI credentials.
