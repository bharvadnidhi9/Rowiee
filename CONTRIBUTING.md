# Contributing to Rowiee

Rowiee is developed in phases. Contributions should be small, reviewable, and verified.

## Branches

- `main` — stable, runnable state.
- `phase/<n>-<topic>` — work for a roadmap phase.
- `feat/<topic>` / `fix/<topic>` — individual changes.

## Before opening a pull request

1. Read `MASTER_PROMPT.md` and the relevant document in `docs/`.
2. Keep changes scoped to one concern; do not mix phases.
3. Run the checks relevant to the changed code:
   - Backend: `python -m pytest backend/tests -q`
   - Frontend: `cd apps/android && npx tsc --noEmit && npx expo lint && npx expo-doctor`
   - Secrets: `python scripts/check_no_secrets.py`
4. Add or update tests for new behaviour.
5. Update documentation when behaviour or architecture changes.

## Commit messages

Use imperative, specific subjects, for example:

- `Add health endpoint and settings model to backend`
- `Scaffold Expo Router tabs for the five primary screens`

Avoid `WIP`, `update`, and commits that mix unrelated files.

## Security

Never commit `.env` files, API keys, real user data, or uploaded syllabuses. Treat all uploaded documents and retrieved web content as untrusted input.
