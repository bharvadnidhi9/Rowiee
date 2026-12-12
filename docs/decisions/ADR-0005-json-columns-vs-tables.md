# ADR-0005: JSON columns vs dedicated tables

- Status: Accepted
- Date: 2026-12-12

## Context

The newer blueprint lists dedicated tables for `learning_goals`, `conversation_messages`, `answer_options`, `submitted_answers`, `assessment_feedback`, `ai_workflow_logs` and RAG entities. The current schema stores several of these as JSON/text columns:

- `user_preferences.learning_goals` (JSON)
- `learning_sessions.transcript` (JSON)
- `questions.options` (JSON)
- `answers.feedback` / `answers.response` (text)
- `topic_mastery.evidence` (JSON)

## Decision

Keep JSON columns for V1 where the data is always read/written as a whole and never queried independently by the application: learning goals, transcript, question options and mastery evidence. Normalise into dedicated tables when a workflow needs filtering, aggregation, referential integrity or source attribution — specifically RAG chunks/sources and AI workflow logs.

## Consequences

Fewer joins and a smaller initial migration; JSON content is validated by Pydantic at API boundaries. The trade-off is weaker database constraints for these fields. This ADR must be revisited before implementing RAG (document chunks, embeddings, retrieved sources) or detailed analytics on individual conversation messages.
