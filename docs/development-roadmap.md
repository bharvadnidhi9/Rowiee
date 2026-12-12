# Development roadmap

| Phase | Deliverable | Status |
|---|---|---|
| 0 | Clean, runnable project foundation | **In progress** — scaffold, docs, health endpoint created |
| 1 | Navigable Android application | Complete |
| 2 | Working frontend–backend integration | Complete |
| 3 | Functional AI teacher | Complete (live models require configured keys) |
| 4 | Syllabus-aware AI teacher | Complete (deterministic extraction; no embeddings) |
| 5 | Functional examination centre | Complete |
| 6 | Personalized learning engine | Complete |
| 7 | Weekly challenge system | Complete |
| 8 | Multimodal learning experience | Deferred to V1.x |
| 9 | Tested V1 Android application / APK | Tests complete; device run and APK pending |
| 0b | Alignment with the newer blueprint | Complete — blueprint doc, root AGENTS.md, MIT license, API aliases, curriculum editing, auth revocation, rate limiting, export/deletion |

## Phase 0 tasks

- [x] Inspect environment and record versions/tooling constraints
- [x] Initialise Git repository and ignore rules
- [x] Establish frontend and backend folder structure
- [x] Write product/architecture/decision documentation
- [x] Add FastAPI health skeleton and pytest
- [x] Add Expo Router scaffold with honest placeholder screens
- [x] Add `.env.example`, Docker Compose template and CI skeleton
- [x] Run and record all verification commands
- [x] Review diff and create the initial commit

## Checkpoint rule

At the end of each phase: report what was completed, files changed, technologies used, how it works, executed tests with results, known limitations and the next phase. Wait for user review before starting a major new phase.
