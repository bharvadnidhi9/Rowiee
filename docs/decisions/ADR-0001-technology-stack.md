# ADR-0001: Phase 0 technology stack

- Status: Accepted
- Date: 2026-12-12

## Context

Rowiee needs an Android client and a Python backend that can support typed AI outputs, relational learning records, and later vector search. The installed environment has Node 26.13, Python 3.14, Android SDK 35/37, and Docker CLI (daemon initially off).

## Decision

- Client: Expo SDK 58.1.3 (React Native 0.88.2, React 19.3.0), Expo Router, TypeScript, scaffolded with the official `default@sdk-58` template.
- Backend: FastAPI 0.168.0, Pydantic 2.14.3, SQLAlchemy 2.1.10, Alembic 1.20.1.
- Database: PostgreSQL 17 with pgvector for later RAG; SQLite only as a development fallback.
- Styling: StyleSheet with theme tokens in Phase 0; NativeWind deferred pending a compatibility check with SDK 58.

## Consequences

Node 26 satisfies the Expo SDK 58 requirement. Exact versions came from the official template and package registry rather than memory. The JDK on PATH is Java 25 from Android Studio; if Gradle rejects it, a JDK 21 install is required before the first native build.
