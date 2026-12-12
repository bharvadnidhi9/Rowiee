# Architecture

## Layering

```
apps/android/src/app          Route definitions only (Expo Router)
apps/android/src/components   Reusable presentation components
apps/android/src/services     REST client, token storage
apps/android/src/store        Client state (Zustand, added when needed)

backend/app/api               HTTP routers, request/response mapping
backend/app/schemas           Pydantic contracts (typed boundaries)
backend/app/services          Business logic, no HTTP or AI SDK details
backend/app/agents            Orchestrator and six thin logical agents
backend/app/ai                Provider interface, adapters, usage logging
backend/app/curriculum        Document extraction, dependency graph, coverage
backend/app/assessments       Deterministic checking, rubric evaluation
backend/app/database          SQLAlchemy models, Alembic migrations
```

Dependencies point inward: routes call services; services call AI/database abstractions. No route contains domain logic; no agent imports FastAPI.

## Why this shape

- **Testable**: services and evaluators can be unit-tested without HTTP or a live model.
- **Provider-independent**: teaching logic depends on a provider interface, not on OpenAI or Gemini SDKs.
- **Phase-friendly**: agents retrieve their state from explicit inputs rather than maintaining autonomous loops.
- **Multi-user-ready**: domain tables carry `user_id` from the start.

## Key flows

### Lesson generation (Phase 3)
1. App sends `{topicId, mode, message?}` with a JWT.
2. Orchestrator loads learner profile, topic mastery evidence and optional RAG context.
3. Teaching Agent builds a structured lesson using the configured task model.
4. Lesson and learning session are persisted; typed response returns to the app.

### Assessment (Phase 5)
1. Assessment Agent generates questions against objectives.
2. App submits answers with timing.
3. Deterministic checker handles objective items; rubric evaluator handles open answers and marks them as *estimated*.
4. Attempt Answers, mistakes and feedback are stored; Learning Analyst updates mastery evidence.

## Cross-cutting rules

- Timeouts, bounded retries and structured logging on every provider call.
- Token/API usage recorded per call in `AIUsageLogs`.
- Human approval before curriculum changes or challenge acceptance.
- Uploaded documents and retrieved text are untrusted: delimited, length-limited, and screened for instruction override attempts.
- No secrets in the client or database; keys are read from backend environment variables.
