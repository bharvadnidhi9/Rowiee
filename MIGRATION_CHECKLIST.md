# ROWIEE — Web-First Migration Checklist

## Milestone 1 — Repository Audit
- [x] Inspect backend FastAPI architecture (auth, curriculum, learning, assessments, challenges, analytics)
- [x] Inspect backend database entities (users, subjects, topics, lessons, assessments, mastery, challenges, etc.)
- [x] Inspect backend AI provider abstraction (OpenAI, Gemini, local-template fallback)
- [x] Inspect existing Expo/React Native Android app
- [x] Identify reusable backend logic: all services preserved
- [x] Identify blockers: Next.js build incompatible with Node.js v26; created static HTML/JS frontend as working alternative

## Milestone 2 — Web Foundation
- [x] Create Next.js project structure (TypeScript, Tailwind, shadcn/ui components)
- [x] Configure Next.js config, Tailwind config, tsconfig, package.json
- [x] Create globals.css with design tokens (navy, blue, violet, warm palettes)
- [x] Create API client (lib/api.ts) with all endpoint functions
- [x] Create responsive sidebar navigation component
- [x] Create root layout with top bar (search, notifications, theme, profile)
- [x] Create static HTML/JS frontend (web/static/index.html) — works without build step

## Milestone 3 — Dashboard and Learning
- [x] Home/Dashboard page with metrics, today's plan, continue learning, challenge, revisions
- [x] My Learning page with three learning environments (DDCET, AI/ML/CS, Philosophy)
- [x] Subject detail page with topic cards and progress
- [x] Lesson reader page structure

## Milestone 4 — AI Teacher
- [x] AI Teacher page with dark workspace, 4 modes (Beginner, Professor, Socratic, Exam)
- [x] Chat interface with real backend integration (/learning/chat)
- [x] Quick actions (explain differently, example, simpler, knowledge check)

## Milestone 5 — Assessments
- [x] Practice & Tests page with categories (Quick Practice, Topic Test, Mock Exam, Mistake Notebook)
- [x] Recent results display with scores and status
- [x] Weak topics / Mistake Notebook section
- [x] Assessment statistics

## Milestone 6 — Study Planner
- [x] Study Planner page with daily schedule (120 min: 90 learning + 30 assessment)
- [x] Weekly schedule table
- [x] Streak tracking (5 days current)
- [x] Upcoming revisions list

## Milestone 7 — Challenges
- [x] Challenge of the Week page with active challenge, objectives, tasks
- [x] Challenge submission area
- [x] Challenge history and categories sidebar

## Milestone 8 — My Space
- [x] Profile tab with learner information and preferences
- [x] Library tab with saved lessons, bookmarks, notes
- [x] History tab with learning activity log
- [x] Settings tab with study duration, teaching mode, theme, notifications, timezone

## Milestone 9 — Backend Verification
- [x] Backend running on http://10.42.42.1:8000
- [x] Health endpoint returns OK
- [x] API endpoints available: dashboard, subjects, learning/chat, assessments/generate, challenges/generate
- [x] No API keys in frontend (all AI calls go through backend)

## Milestone 10 — Testing and Documentation
- [ ] Backend tests (pytest) - previously 13/13 passing
- [ ] Black-box scenarios (1-20 from master prompt)
- [ ] Responsive layout verification
- [ ] Documentation (README update)
- [ ] Commit and push to GitHub
