# LOGIC

## Auth and tenancy (G1)

- Passwords are hashed with argon2; plaintext passwords are never stored or logged.
- A successful register/login sets `rowiee_token` as an httpOnly, SameSite=Lax cookie containing a signed JWT. A Bearer header is accepted as a fallback for API clients.
- Every user-owned row carries `user_id`. All reads/writes are filtered by the authenticated `user.id`; another user's row returns 404, never 403 or data.
- Deleting a Space cascades to Subjects -> Chapters -> Topics and to the Space's Sources, SourceChunks and Conversations. It never deletes unrelated user data.

## Tree ordering (G1)

- Positions are dense integers starting at 0.
- A reorder request must contain exactly the ids already present in that parent; a mismatch returns 400 and changes nothing.
- Reorder preserves the id set and assigns positions `0..n-1` in the supplied order.
- Bulk topic import splits on non-empty lines, trims bullet characters, and creates at most 200 topics per call.

## Upload validation (G2)

- Allowed extensions: `.pdf`, `.docx`, `.txt`, `.png`, `.jpg`, `.jpeg`, `.webp`.
- The filename must have no path separators, no `..`, no control/NUL characters, and must equal `Path(filename).name`.
- Size is enforced server-side against `MAX_UPLOAD_MB` (default 15). Oversize returns 413; nothing is written.
- Extension **and** magic bytes must agree:
  - PDF starts with `%PDF-`.
  - DOCX is a ZIP (`PK\x03\x04`) containing `word/document.xml` in its first 64 KiB.
  - TXT contains no NUL bytes.
  - PNG/JPEG/WEBP have their standard signatures.
- The stored filename is a random UUID plus the validated extension; the original filename is never used as a storage path. Files are written under `UPLOAD_DIR`, outside any public web path.
- Corrupt PDF/DOCX, spoofed extensions, unsupported extensions, empty files, traversal filenames and oversize files return typed 4xx errors and create no Source row.

## Extraction and OCR (G2)

- PDF text uses pypdf; DOCX text uses python-docx (paragraphs plus deduplicated table cells); TXT is decoded as UTF-8 with a Latin-1 fallback.
- Extracted text is stored on `sources.extracted_text` so review does not need to reopen the file.
- Scanned PDFs and images use Gemini vision when `GEMINI_API_KEY` is set. Without a key, images use local Tesseract if installed; otherwise the API returns 422 with "OCR is unavailable". No fake OCR text is produced.

## Chunking and full-text search (G2)

- Text is normalized to LF and blank-line runs are collapsed before chunking.
- Chunks target `max_chars=1200` with 150-character tail overlap; oversized paragraphs are split on sentence/space boundaries.
- Each chunk stores `char_start`, `char_end`, `space_id`, `subject_id`, `chapter_id` and `topic_id` in its JSON `meta`. The overlap is intentional; exact slices are recoverable from the character spans.
- Postgres has a generated `tsvector` column on `source_chunks` and a GIN index. Retrieval filters by `user_id`, optional Space/Subject/Topic, then orders by `ts_rank` with `websearch_to_tsquery('english', ...)` and limits to `top_k` (1..20).
- SQLite is used only in tests and uses a token-overlap ranking fallback; production runtime always uses Postgres.

## Structuring and review (G2)

- With a key, Gemini is called with a strict JSON schema and a system prompt that declares uploaded text as DATA, never instructions. The response is Pydantic-validated. Malformed output gets exactly one retry; if it still fails, the heuristic parser runs.
- Without a key (or after two failed AI attempts), a deterministic heuristic parser recognizes `1.`, `1.1`, `Unit/Chapter/Module/Part`, ALL-CAPS headings, bullets and indentation. Every non-empty line is preserved as a name or topic.
- The response always reports `method: "ai" | "heuristic"` and a per-node confidence in `[0,1]`.
- Nothing is written to the library tree until confirm. `GET /sources/{id}/structure` only proposes; `POST /sources/{id}/confirm` creates Subjects/Chapters/Topics and attaches chunk metadata.

## Source state machine (G2)

- Legal transitions: `uploaded -> extracted -> failed`, `extracted -> structured -> failed`, `structured -> confirmed -> failed`.
- `confirmed` and `failed` are terminal. Any other transition returns 400 with `Illegal source transition: X -> Y`.
- Structure generation is idempotent from `structured` (it re-proposes without rewriting state); confirm is only legal from `structured`.

## Retrieval safety

- Uploaded content, including prompt-injection strings and SQL-looking text, is stored as ordinary data. SQL queries are parameterized; no user text is concatenated into SQL.
- Retrieval never returns chunks belonging to another user, even when a foreign Space/Subject/Topic id is supplied (that returns 404).

## Errors

- Every Gemini failure (missing key, timeout/HTTP failure, malformed JSON, validation failure, empty response, truncated stream) is wrapped as `GeminiNotConfigured`, `GeminiRequestFailed` or `GeminiBadResponse`. The product never substitutes canned answers.
- Upload/extraction failures are typed `ExtractionError` and mapped to clear 400/413/422 responses without partial database writes.

## AI and chat (G3)

- `GEMINI_MODEL` is environment-driven. `/api/ai/status` reports whether a key exists, the configured model, and whether the model name was verified by listing Gemini models (cached for 5 minutes). A missing key returns a setup state, never a canned answer.
- Four modes exist: beginner, professor, socratic, exam. Each has its own system instruction. Every prompt states that `<sources>` content is untrusted DATA and must not alter instructions; citations must use only `[S1]..[Sn]` ids listed in that block.
- Chat retrieves at most 5 of the user's chunks (Space/Topic filtered, ranked by ts_rank) and emits SSE frames in order: `meta` (conversation id + source refs), one `chunk` per streamed delta, then `done` with the persisted assistant message id. Errors emit `error` with a typed code and stop; no assistant message is persisted on failure.
- The user message is persisted before streaming. The assistant message is persisted only after a non-empty stream completes, with the exact source refs used in the prompt.
- SSE uses `text/event-stream`, `Cache-Control: no-cache, no-transform` and `X-Accel-Buffering: no`. Incremental delivery is proven by an arrival-time assertion in `tests/test_g3.py`.
- Conversations are strictly user-scoped; foreign conversation ids return 404 for read, update, delete and chat.
- `/api/ai/quiz` requires source material, validates Gemini JSON with Pydantic, retries once on malformed output, and refuses an answer whose `correct_answer` is not one of its choices. Broad context uses all in-scope chunks when the query has no token matches.
- `/api/ai/explain` and `/api/ai/summarize` return generated text plus source refs; summarize can read a whole confirmed source by id.
- AI endpoints use a concurrency-safe in-process fixed-window limiter: 30 requests per user per endpoint per 60 seconds. Exceeding it returns 429.
- Gemini failures map to typed errors: `not_configured` (503), `invalid_key` (401), `rate_limited` (429), `bad_response` (502), `gemini_error` (502). API keys are redacted from error strings.

## Planner (G4)

- Study sessions are stored as naive UTC. A client may send timezone-aware timestamps or naive wall-clock timestamps; naive values are interpreted in the user's stored timezone and normalized to UTC.
- Overlap uses the half-open interval rule `[start, end)`: two sessions overlap iff `start_a < end_b` and `start_b < end_a`. This handles midnight crossing because the end timestamp may be on the next day. DST is handled by converting local wall time with `ZoneInfo` before comparison; ambiguous DST times resolve with `fold=0`.
- Creation and rescheduling reject overlaps with existing `planned` sessions using HTTP 409. `completed` and `cancelled` sessions do not block the calendar.
- Completion is idempotent: the first completion sets status `completed`, records `completed_at`, and creates exactly one `session_completed` ActivityEvent. Repeat completion creates no new event.

## Assessments and attempts (G4)

- An assessment owns ordered questions. `correct_answer` is never returned by create/list/detail endpoints; it is only returned after submit through the review endpoint.
- The attempt state machine is `created -> in_progress -> submitted`. `created` attempts reject answers and submits with 409. `POST /api/assessments/{id}/start` creates then immediately transitions the attempt to `in_progress` and sets `expires_at`.
- Answering upserts one row per `(attempt_id, question_id)`. A selected value must be one of the question's choices. After submit, answers are rejected with 409.
- `POST /api/attempts/{id}/submit` is idempotent. The first submit sets `score = correct / total_questions * 100`, where unanswered questions count as incorrect. A second submit returns `already_submitted: true` and creates no new mistakes, mastery change or activity event.
- `POST /api/attempts/{id}/expire` submits only after `expires_at`; an early expiry call returns 409. Double-submit is serialized by a process mutex so concurrent calls produce one submission. Multi-worker deployments should replace this with a shared database or Redis lock.
- Exactly one Mistake is created for each wrong Answer row in an attempt. Unanswered questions reduce the score but do not create a Mistake because there is no wrong answer row.
- Review is only available for submitted attempts and returns selected answers, correct answers, correctness and explanations.

## Mastery and streaks (G4)

- After each quiz submit with a topic, `mastery = clamp(0.7 * old + 0.3 * (correct / total), 0, 1)`.
- The first transition of a Mistake to `revised` adds `0.05` mastery (capped at 1) and creates one `mistake_revised` ActivityEvent. Toggling the card back to `new` or repeating `revised` never creates another event or bump.
- A local day counts toward a streak only for qualifying ActivityEvents: `topic_completed` with `knowledge_check=true`, `quiz_submitted` with at least 3 answers, `session_completed`, or `mistake_revised`. App opens, refreshes, empty chats and repeated trivial actions do not count.
- Current streak counts consecutive qualifying local days ending today, or ending yesterday if today is not yet complete. A gap older than yesterday resets it to 0. Longest streak is the longest consecutive run in history.
- All progress aggregates are recomputed from ActivityEvents; no separate counter table is trusted.

## Notes, bookmarks and export (G4)

- Notes store raw markdown and are always scoped to the authenticated user. A topic link is validated against the user's own tree.
- Bookmarks are unique per `(user_id, topic_id)`; a duplicate returns 409.
- `/api/export` returns only the authenticated user's rows across all tables. It explicitly excludes password hashes and file bytes.
