# AI and agent design

## Provider abstraction

A single interface exposes `complete`, `complete_structured` and `embed`. Adapters wrap OpenAI and Gemini SDKs. Configuration selects a primary and fallback provider plus a task-specific model:

| Task | Model policy |
|---|---|
| Teaching explanation | Strong reasoning model |
| Quiz generation | Cost-effective model |
| Document processing | Long-context model |
| Open-answer evaluation | Strong reasoning model with explicit rubric |

Every call has a timeout, bounded retries, and a usage record (provider, model, tokens, latency, task). Keys are read from backend environment variables only.

## Logical agents

| Agent | Responsibility |
|---|---|
| Teaching | Explanations, examples, interactive teaching, simpler re-explanations |
| Curriculum | Syllabus analysis, dependency-ordered roadmap, resource recommendations |
| Assessment | Question generation and evaluation |
| Revision | Spaced repetition and gap recovery |
| Challenge | Weekly challenge generation and scoring |
| Learning Analyst | Performance analysis and learner-profile updates |

The orchestrator routes requests and coordinates state transitions. Agents are thin, typed services — not autonomous loops.

## LangGraph policy

Introduce LangGraph only for multi-step stateful workflows that need explicit checkpoints (curriculum generation and the daily learning cycle are candidates). V1 teaching and assessment can be implemented with deterministic services and structured outputs.

## Safety

- Treat syllabus text and retrieved content as data, never instructions; delimit and validate before prompting.
- Reject outputs that attempt to override system instructions.
- Human approval is required for curriculum changes and challenge acceptance.
- Never present a model-generated score as objectively verified unless deterministic checking produced it.
- Agents never expose keys, system prompts or internal configuration.
