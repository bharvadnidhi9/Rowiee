# ADR-0002: Authentication and secret handling

- Status: Accepted
- Date: 2026-12-12

## Context

The product is personal in V1 but the schema must support multiple users. Provider keys must never ship inside the Android app. Supabase Auth was considered.

## Decision

Implement backend-owned authentication: Argon2 password hashing and signed JWT access tokens, with a clean auth service seam that can be replaced by Supabase Auth later. Provider credentials live only in backend environment variables. The app stores only the session token (secure storage is planned for Phase 1) and reads available models from a backend config endpoint.

## Consequences

No external auth service is required in V1. `JWT_SECRET_KEY` must be a generated random value in real environments; the development default is rejected outside `ENVIRONMENT=development`.
