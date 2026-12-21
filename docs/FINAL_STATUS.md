# Final honest status (G9)

Verification date: 2026-12-21. Branch: `rebuild/rowiee-v2`.

| Feature | Status | Evidence |
|---|---|---|
| Empty-first install (no subjects/topics/questions/stats) | Working | Clean-slate DB wipe + first-timer Playwright flow in `docs/evidence/G9_CLEAN_SLATE.txt` |
| Register/login/logout/me, argon2 + httpOnly cookie, tenant scoping | Working | API G1 tests; UI second-user and returning-user personas |
| Spaces and ordered Subject/Chapter/Topic tree, reorder, bulk import | Working | API G1 tests; first-timer/browser personas |
| Syllabus upload validation, extraction, chunking, FTS, review/confirm | Working | API G2 tests; G2 live smoke; first-timer PDF flow |
| Gemini provider, per-mode prompts, retrieval citations | Working (mocked tests) | API G3 tests |
| SSE chat through same-origin typed client | Working (parser/proxy tested; real-key stream not tested) | `docs/evidence/G5_LIVE_PROXY_AUTH.txt`, SSE parser test, G3 timing test |
| AI no-key setup state, no canned answers | Working | `tests/e2e/human-personas.spec.ts`, first-timer flow |
| Planner overlap, attempts/timer, mistakes, mastery, honest streak, progress, notes, bookmarks, export | Working | API G4 tests + G4 live smoke |
| Design system, tokens, fonts, 3D hero with guardrails, shell, command palette, theme, connection badge | Working | G5 checks, contrast/design-lint tests, 72 screenshots |
| All nine product pages wired to real API | Working | G6 build/route responses, Playwright visual sweep |
| Human personas (automated subset), slow network, backend-down recovery | Working | 8 persona tests passed; `docs/evidence/G7_BACKEND_DOWN.txt` |
| Live Gemini call | NOT VERIFIED | No `GEMINI_API_KEY` configured; setup state shown instead |
| Model visual critique of screenshots | NOT PERFORMED | This model cannot read images; relied on lint/contrast/axe/overflow |
| Mutmut/Stryker mutation score | NOT RUN | Tools unavailable in environment |
| Production LCP/FPS | NOT VERIFIED | Only dev mode measured: 5212ms/8 FPS and 1624ms/22 FPS in two real runs |
| Bundle secrets | Clean | `BUNDLE_SECRET_HITS=0` in `docs/evidence/G8_HARDENING.txt` |
| Runtime mock data | Clean | `RUNTIME_MOCK_HITS=0` in `docs/evidence/G8_HARDENING.txt` |

## Bugs found and fixed during verification

1. `/api/status` shape mismatch in the connection hook (`db` vs `database`).
2. Multipart upload broken by a global JSON `Content-Type` header.
3. Register/login redirect race after authentication.
4. Teacher/upload missing `h1` and labeled landmarks for axe.
5. Sign-out did not navigate to `/login`.
6. Command palette Enter did not activate the first filtered page.
7. Connection badge kept stale `Connected` state during a real API outage.
8. `scripts/dev.ps1` reused one log file for stdout and stderr; split into separate files.

## Explicitly not claimed

- No live Gemini answer was generated or observed.
- No screenshot was visually scored by an image-capable model.
- No production-build FPS/LCP number is reported.
- No mutation score is reported.
