# ADR-0003: Datastore strategy

- Status: Accepted
- Date: 2026-12-12

## Context

RAG and embeddings need pgvector. Docker Desktop was installed but its daemon was not running when Phase 0 began, so a Postgres-only setup would block local backend testing.

## Decision

Design for PostgreSQL + pgvector as the production target. Keep a documented SQLite fallback for the health phase and early non-vector development. SQLAlchemy models must avoid Postgres-only column types outside the vector module; Alembic migrations target Postgres, with the fallback clearly marked as development-only. `docker-compose.yml` provides the pgvector image for when Docker is available.

## Consequences

Developers can run backend tests without Docker. Vector features cannot be tested until Postgres is running; they are explicitly out of scope until Phase 4.
