# Testing strategy

## Current gates

| Layer | Command | Status |
|---|---|---|
| Backend unit/API/integration | `python -m pytest backend/tests -q` | 8 tests covering auth, CRUD, full V1 workflow, upload and isolation |
| Secret scan | `python scripts/check_no_secrets.py` | Pass |
| Frontend types | `npx tsc --noEmit` | Pass |
| Frontend lint | `npx expo lint` | Pass |
| Expo dependency health | `npx expo-doctor` | 20/20 |
| Android bundle | `npx expo export --platform android` | Pass (Hermes bundle) |
| Migrations | `alembic upgrade head` | Pass |

## Planned additions

- Provider failure / fallback test with a stubbed provider.
- Prompt-injection screening test for `screen_untrusted`.
- Grading tests for MCQ, short answer and malformed submissions.
- Mastery and revision scheduling unit tests.
- Frontend component and navigation tests (Jest + Testing Library).
- Device run and APK install verification.

## Rule

Report executed commands and actual results. If a check cannot be run, say so explicitly. Never present generated code as verified functionality.
