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
