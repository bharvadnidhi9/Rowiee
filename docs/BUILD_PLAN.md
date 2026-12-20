# BUILD PLAN

- [x] G0 Restart and scaffold
- [x] G1 Backend core (auth + spaces/subjects/chapters/topics CRUD + reorder + bulk import + tenant isolation tests; migrations applied on Postgres)
- [x] G2 Sources and syllabus (upload validation, extraction, OCR setup state, chunking + Postgres FTS, AI/heuristic structuring, review/confirm, tenant isolation; 20 tests passed + live Postgres smoke)
- [x] G3 AI (typed Gemini provider, mode prompts, retrieval citations, SSE chat with timing test, conversation CRUD, quiz/explain/summarize, rate limits, setup state; 31 tests passed total)
- [x] G4 Learning engine (planner overlap/DST, attempt state machine, timer expiry, mistakes, mastery, honest streak, progress aggregation, notes/bookmarks/export; 47 tests passed + live Postgres smoke)
- [ ] G5 Frontend foundation
- [ ] G6 Pages
- [ ] G7 Full human test pass
- [ ] G8 Hardening
- [ ] G9 Docs and final verification
