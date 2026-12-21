# TEST REPORT

## Environment

- Date: 2026-12-20
- OS: Windows (PowerShell)
- Branch: `rebuild/rowiee-v2`
- Python venv: `apps/api/.venv`
- Database: Docker container `rowiee-db-1`, image `pgvector/pgvector:pg16`, port 5432
- API: `uvicorn app.main:app --host 127.0.0.1 --port 8000`
- Gemini key: absent. Live Gemini calls are **not verified**; AI failures are tested with provider mocks inside tests only.

## Test totals by gate

| Gate | Command | Result | Evidence |
|---|---|---|---|
| G0 | `scripts/doctor.ps1` | 5 passed, 0 failed, Gemini WARN | `docs/DAILY_DEVELOPMENT_LOG.md` |
| G1 | `cd apps/api; .\.venv\Scripts\python -m pytest -q` | 12 passed | `apps/api/tests/test_g1.py` |
| G2 | `cd apps/api; .\.venv\Scripts\python -m pytest -q` | 20 passed in 3.70s (12 G1 + 8 G2) | `apps/api/tests/test_g2.py`, `docs/evidence/G2_LIVE_SMOKE.txt` |
| G3 | `cd apps/api; .\.venv\Scripts\python -m pytest -q` | 31 passed in 5.76s (12 G1 + 8 G2 + 11 G3) | `apps/api/tests/test_g3.py`, `docs/evidence/G3_LIVE_SMOKE.txt` |
| G4 | `cd apps/api; .\.venv\Scripts\python -m pytest -q` | 47 passed in 26.49s (12 G1 + 8 G2 + 11 G3 + 16 G4) | `apps/api/tests/test_g4.py`, `docs/evidence/G4_LIVE_SMOKE.txt` |

## G2 groups

- Upload validation/security: spoofed PDF, corrupt PDF, traversal filename, unsupported extension, empty file, oversize (413), PNG without OCR (422), SQL-looking filenames/text as data.
- Extraction: real TXT bytes, minimal valid PDF parsed by pypdf, real DOCX written by python-docx, PNG signature validation.
- Chunking: overlapping spans cover the original normalized text exactly when reconstructed by `char_end`.
- Structuring: heuristic parsing, AI schema validation with a mocked provider, one retry then heuristic fallback, prompt-injection text treated as data.
- Lifecycle: confirm before structure rejected with an illegal-transition error.
- Confirm: Subjects/Chapters/Topics created, chunk metadata attached.
- Retrieval: tsrank/FTS path against Postgres in the live smoke; token-overlap fallback in SQLite tests; tenant isolation and topic filtering.
- Migrations: downgrade then upgrade on real Postgres both exited 0.

## G3 groups

- AI status: missing-key setup state and model verification with a mocked key.
- Prompts: all four modes include their own instruction, untrusted-data warning and citations.
- SSE: three mocked chunks arrive at increasing timestamps (>=40ms apart), followed by `done`; error frames for 429 and truncated/malformed streams; no assistant message is persisted on error.
- Conversations: create/list/get/patch/delete and full tenant isolation.
- Generation: Pydantic-validated quiz, one retry on malformed JSON, 422 with no sources, explain/summarize with source refs.
- Rate limiting: fixed-window helper allows up to the limit, blocks the next request and resets after the window.
- Live API: no-key setup state and OpenAPI paths verified over HTTP.

## G4 groups

- Pure rules: Hypothesis properties for score bounds/monotonicity, mastery formula and bounds, overlap symmetry and adjacency, and aggregate recomputation from events.
- Time/boundaries: streak across gaps, leap day, DST local-day conversion, timezone change, and quiz answer-count threshold.
- Planner: overlap rejection, midnight crossing, reschedule, idempotent completion, and tenant isolation.
- Assessments: hidden answers before submit, legal/illegal attempt transitions, answer validation, idempotent double submit, timer expiry, review, and tenant isolation.
- Mistakes/progress: exactly one mistake per wrong answer, one revision event/mastery bump ever, activity-based summary/streak, and export scoped to the user.
- Concurrency: threaded double submit produced one submission, three mistakes and one quiz event; a direct duplicate-answer insert was rejected by the unique constraint.
- Migrations: timer fields migrated up, down and up again on real Postgres with exit code 0.

## Bugs found and fixed

- `pyproject.toml` had a UTF-8 BOM that pytest rejected; rewritten without BOM.
- G1 tests leaked dependency overrides between modules; fixture now sets/clears overrides per test.
- `SourceOut` omitted `stored_name` needed to verify randomized storage names; added.
- Upload validator had an always-true `suspicious` expression; fixed to check each forbidden character explicitly.
- Test PDF fixture needed a valid xref table; implemented a real minimal PDF builder.
- G3 streaming generator used a separate session factory that did not see the overridden test database; it now uses the request-scoped session.
- Broad quiz generation returned 422 when ranked retrieval had no token matches; it now falls back to all in-scope chunks.
- G4 tests used a shared in-memory SQLite connection that made threaded requests see stale or missing users; the G4 fixture now uses a file-backed SQLite database.
- G4 parallel submit saw stale read transactions; submit now refreshes the session inside a process mutex before deciding idempotency.
- G4 single-item GET routes for mistakes/notes/bookmarks were missing and returned 405; added.

## Open issues / not tested

- Live Gemini call: not run (no key). AI structuring, chat, quiz, explain and summarize tests use a mocked provider; the product must show its setup state. Mistake explanation was not live-verified for the same reason.
- Next.js proxy SSE buffering: not verified live without a key. Backend incremental delivery is verified; the proxy path must be retested in G6/G7.
- Frontend pages are not yet wired to these endpoints (G5/G6).
- Double-submit idempotency is protected by a process-local mutex; a multi-worker deployment needs a shared Redis/database lock.
- Humanized browser personas, axe, screenshots and performance measurement are pending G7/G8.
- No visual screenshot review has happened yet; no claim is made about UI appearance.

## G5/G6 frontend (2026-12-21)

- Commands (real, apps/web):
  - `npm run test` => 6 files passed, 12 tests passed (Vitest). Exit 0. Warnings: Vite CJS deprecation notice, Node localStorage warning in jsdom env.
  - `npm run typecheck` => exit 0.
  - `npm run lint` => PASS: No ESLint warnings or errors.
  - `npm run build` => exit 0; routes built: /, /library, /teacher, /planner, /practice, /mistakes, /progress, /space, /upload, /login, /register, /design-system, /_not-found.
- G5 foundation delivered: palette/type tokens, grain/spotlight/material CSS, lazy HeroScene, TiltCard, motion utilities, AppShell + command palette + theme toggle + connection badge, typed API client from OpenAPI (src/lib/api/client.ts only), auth pages, /design-system.
- G6 pages delivered and wired to real API: Home, Library (spaces/subjects/chapters/topics CRUD + bulk topic import + upload entry), Upload review (editable structure tree + confirm), AI Teacher (conversations, SSE streaming via same client, source refs panel, setup state when no key), Planner, Practice (AI quiz generation/start/answer/submit/expire/review), Mistakes, Progress, My Space (notes/bookmarks/history/profile/export).
- API contract: schema.d.ts generated from live /openapi.json; committed snapshot src/lib/api/openapi.json; type-contract test compares generated AST string.
- Live proxy/auth smoke (real): GET http://127.0.0.1:3000/api/status via Next.js returned backend JSON with database:true. Register/login/logout/me flow through Next.js proxy succeeded (HTTP 200/200/200/401-after-logout/200/200). Evidence: docs/evidence/G5_LIVE_PROXY_AUTH.txt, docs/evidence/G5_ROUTE_RESPONSES.txt.
- E2E (real Playwright, Chromium installed): tests/e2e/first-timer.spec.ts passed (register -> create space/subject/chapter/topic -> upload syllabus PDF -> review/confirm structure -> teacher shows AI setup state, no canned answers). Command exit 0.
- Visual/a11y sweep (real Playwright): tests/e2e/visual-and-a11y.spec.ts passed 1/1 in 3.0m after a11y fixes. 12 routes x 2 themes x 3 widths = 72 screenshots in docs/screenshots/. Checks: no horizontal overflow, no axe violations at 1440 (color-contrast rule disabled in script; contrast covered by token test), no page errors, no failed requests (excluding nav aborts), no console errors. Evidence: docs/evidence/G7_VISUAL_SWEEP.txt.
- Bugs fixed during G5/G6: use-connection checked db=="ok" but real status uses database:boolean (fixed); global JSON content-type broke multipart upload (removed default header); register/login redirected to / after auth state update (fixed with submit guard); teacher/upload missing h1/landmark labels (fixed).

## Still not verified / open

- Live Gemini call not run (no key present). AI setup state is shown; no fake answers.
- Next.js rewrite SSE buffering under real Gemini stream not verified (no key). SSE parser/client has incremental unit test.
- Full AGENTS G7 persona suite not complete (only first-timer flow automated; missing messy typist, impatient clicker, returning-user persistence across browser context, keyboard-only full flow, slow network throttling, backend-down recovery, AI-not-configured as dedicated e2e beyond teacher page, learner-loop with real quiz/mistake/progress, second-user isolation in browser). Backend tenant isolation is covered by API tests.
- Exploratory dead-action sweep report not produced; visual sweep loaded every route but did not click every control.
- G8 hardening/security/perf/mutation/bundle-secret-grep not completed.
- G9 clean-slate run, final README/status table, and final commit/push evidence pending this gate.
- Visual critique by image-capable model NOT performed (model cannot read images). Screenshots exist for human review.

## G7/G8 results (2026-12-21)

- Playwright `tests/e2e/human-personas.spec.ts`: 8 passed in 1.7m. Covers returning-user persistence in a fresh browser context, second-user isolation through the UI, messy typist (unicode/emoji/empty submit), impatient double-clicks, keyboard-only command palette, AI-not-configured setup state, CDP slow-network throttle, and exploratory primary-nav sweep with zero console/page errors.
- Playwright `tests/e2e/backend-down.spec.ts`: 1 passed in 43.2s. Real API process killed and restarted; badge went Connected -> Offline -> Connected automatically. Evidence: docs/evidence/G7_BACKEND_DOWN.txt.
- Product bugs found and fixed in G7: sign-out did not navigate to /login; command palette Enter did not activate the first filtered page; connection badge showed stale Connected state during API outage (React Query infinite retry prevented refetch-error finalization).
- Playwright `tests/e2e/performance.spec.ts`: real dev-mode values LCP=5212ms, FPS=8 at 1440x900. Not a production benchmark.
- G8 commands: API pytest 47 passed in 18.85s; web Vitest 12 passed; lint clean; build exit 0; bundle secret hits 0; runtime mock hits 0. Evidence: docs/evidence/G8_HARDENING.txt.
- Still open: live Gemini call/stream (no key), mutmut/Stryker mutation score (tool unavailable), image-capable visual critique (model cannot read screenshots), production-mode LCP/FPS (only dev measured).

## G9 final verification (2026-12-21)

- Wiped DB (`docker compose down -v`), removed uploads, started via `scripts/dev.ps1`, migrations applied from empty. Doctor: 5 passed, 0 failed, Gemini WARN. Evidence: docs/evidence/G9_CLEAN_SLATE.txt.
- Brand-new-user Playwright walkthrough on the wiped DB: 1 passed (38.0s), ending at the real AI setup state.
- Final real totals: API pytest 47 passed in 18.72s; web Vitest 12 passed; typecheck/lint/build all exit 0; full Playwright suite 12 passed in 4.7m.
- Final dev-mode performance in the full suite: LCP=1624ms, FPS=22. Earlier run: LCP=5212ms, FPS=8. No production benchmark.
- Live Gemini NOT verified (no key). Image-capable visual critique NOT performed. Mutation score NOT measured (tools unavailable).
- Final honest table: docs/FINAL_STATUS.md. README rewritten for the rebuilt monorepo.
