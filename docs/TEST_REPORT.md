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

## G2 groups

- Upload validation/security: spoofed PDF, corrupt PDF, traversal filename, unsupported extension, empty file, oversize (413), PNG without OCR (422), SQL-looking filenames/text as data.
- Extraction: real TXT bytes, minimal valid PDF parsed by pypdf, real DOCX written by python-docx, PNG signature validation.
- Chunking: overlapping spans cover the original normalized text exactly when reconstructed by `char_end`.
- Structuring: heuristic parsing, AI schema validation with a mocked provider, one retry then heuristic fallback, prompt-injection text treated as data.
- Lifecycle: confirm before structure rejected with an illegal-transition error.
- Confirm: Subjects/Chapters/Topics created, chunk metadata attached.
- Retrieval: tsrank/FTS path against Postgres in the live smoke; token-overlap fallback in SQLite tests; tenant isolation and topic filtering.
- Migrations: downgrade then upgrade on real Postgres both exited 0.

## Bugs found and fixed

- `pyproject.toml` had a UTF-8 BOM that pytest rejected; rewritten without BOM.
- G1 tests leaked dependency overrides between modules; fixture now sets/clears overrides per test.
- `SourceOut` omitted `stored_name` needed to verify randomized storage names; added.
- Upload validator had an always-true `suspicious` expression; fixed to check each forbidden character explicitly.
- Test PDF fixture needed a valid xref table; implemented a real minimal PDF builder.

## Open issues / not tested

- Live Gemini call: not run (no key). AI structuring tests use a mocked provider; the product must show its setup state.
- Frontend pages are not yet wired to these endpoints (G5/G6).
- Humanized browser personas, axe, screenshots and performance measurement are pending G7/G8.
- No visual screenshot review has happened yet; no claim is made about UI appearance.
