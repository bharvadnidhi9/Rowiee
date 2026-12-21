# BUILD PLAN

- [x] G0 Restart and scaffold
- [x] G1 Backend core (auth + spaces/subjects/chapters/topics CRUD + reorder + bulk import + tenant isolation tests; migrations applied on Postgres)
- [x] G2 Sources and syllabus (upload validation, extraction, OCR setup state, chunking + Postgres FTS, AI/heuristic structuring, review/confirm, tenant isolation; 20 tests passed + live Postgres smoke)
- [x] G3 AI (typed Gemini provider, mode prompts, retrieval citations, SSE chat with timing test, conversation CRUD, quiz/explain/summarize, rate limits, setup state; 31 tests passed total)
- [x] G4 Learning engine (planner overlap/DST, attempt state machine, timer expiry, mistakes, mastery, honest streak, progress aggregation, notes/bookmarks/export; 47 tests passed + live Postgres smoke)
- [x] G5 Frontend foundation (design tokens/fonts/grain/spotlight, TiltCard, lazy HeroScene, motion utilities, shell + command palette + theme + connection badge, typed API client from OpenAPI, auth pages, design-system page; tests/lint/typecheck/build pass; same-origin proxy+auth smoke verified)
- [x] G6 Pages (Home, Library, Upload review, AI Teacher, Planner, Practice, Mistakes, Progress, My Space wired to real API with loading/error/empty/success states; no preset content; AI setup state shown when key missing)
- [x] G7 Full human test pass (automated: first-timer phone flow; 8 persona specs including returning-user persistence, second-user isolation, messy typist, impatient clicker, keyboard-only, AI-not-configured, slow-network CDP throttle and exploratory nav sweep; visual/a11y sweep 72 screenshots; backend-down kill/restart recovery. Live Gemini-configured persona still not runnable without a key.)
- [x] G8 Hardening (API 47 tests, web 12 tests, lint/typecheck/build, bundle secret grep 0 hits, runtime mock grep 0 hits, real dev LCP/FPS measured. Mutation tooling unavailable; reported in TEST_REPORT.)
- [x] G9 Docs and final verification (clean DB wipe + single start command + doctor 5/0 + brand-new-user Playwalk + final suites: API 47, web 12, E2E 12; README/TEST_REPORT/FINAL_STATUS updated)
