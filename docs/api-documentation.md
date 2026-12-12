# API documentation

Base URL (local): `http://10.0.2.2:8000` from the Android emulator, `http://localhost:8000` from a host machine. All endpoints except `/health` require `Authorization: Bearer <token>`.

OpenAPI docs: `/docs`.

## Implemented endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness check (public) |
| POST | `/api/v1/auth/register` | Create account, preferences and profile; returns token |
| POST | `/api/v1/auth/login` | Returns token |
| GET | `/api/v1/auth/me` | Current user |
| GET/PUT | `/api/v1/auth/preferences` | Learning preferences |
| GET | `/api/v1/auth/profile` | Learner profile |
| GET | `/api/v1/subjects/departments` | Three seeded departments |
| POST/GET | `/api/v1/subjects` | Create/list subjects |
| GET/PATCH/DELETE | `/api/v1/subjects/{id}` | Read, update, archive subject |
| POST | `/api/v1/curriculum/syllabus` | Manual syllabus plus heuristic outline |
| POST | `/api/v1/curriculum/upload` | PDF/DOCX/TXT/MD upload (5 MB limit) |
| POST | `/api/v1/curriculum/generate` | AI curriculum draft (requires approval) |
| GET | `/api/v1/curriculum/syllabuses` | List syllabuses |
| GET | `/api/v1/curriculum/{id}/roadmap` | Units/chapters/topics and coverage |
| POST | `/api/v1/curriculum/{id}/approve` | Approve a roadmap |
| POST/GET | `/api/v1/learning/lessons` | Generate/list structured lessons |
| POST | `/api/v1/learning/chat` | Conversational teaching |
| GET | `/api/v1/learning/sessions` | Conversation history |
| GET | `/api/v1/learning/topics/{id}/mastery` | Evidence-backed mastery |
| GET | `/api/v1/learning/topics/{id}/resources` | Recommended resources |
| POST/GET | `/api/v1/assessments/generate` and `/api/v1/assessments` | Generate/list assessments |
| POST | `/api/v1/assessments/{id}/attempts` | Submit answers; deterministic or estimated grading |
| GET | `/api/v1/assessments/attempts` | Attempt history |
| GET | `/api/v1/assessments/weak-topics` | Weak-topic analysis |
| GET | `/api/v1/analytics/dashboard` | Daily plan, progress, mastery, revisions, challenge |
| GET | `/api/v1/analytics/mastery` | Mastery by topic |
| POST/GET | `/api/v1/challenges/generate` and `/api/v1/challenges` | Generate/list challenges |
| POST | `/api/v1/challenges/{id}/accept` | Accept a proposed challenge |
| POST | `/api/v1/challenges/{id}/tasks/{task}/complete` | Tick a task |
| POST | `/api/v1/challenges/{id}/submit` | Submit and evaluate (estimated) |
| POST | `/api/v1/auth/refresh` | Issue a fresh token |
| POST | `/api/v1/auth/logout` | Revoke all previously issued tokens |
| GET/PATCH | `/api/v1/curriculum/{id}` | Read / rename a syllabus |
| POST | `/api/v1/curriculum/{id}/topics` | Add a topic |
| PATCH/DELETE | `/api/v1/curriculum/{id}/topics/{topic_id}` | Edit / remove a topic |
| POST | `/api/v1/curriculum/{id}/topics/reorder` | Reorder topics |
| POST | `/api/v1/curriculum/{id}/regenerate` | Regenerate a chapter's topics (returns draft) |
| POST/GET | `/api/v1/teacher/sessions` and `/api/v1/teacher/history` | Blueprint-compatible teaching contract |
| POST | `/api/v1/teacher/sessions/{id}/messages` | Send a message in a session |
| GET | `/api/v1/progress/overview`, `/progress/subjects/{id}`, `/progress/weak-topics`, `/progress/revisions` | Blueprint-compatible progress contract |
| GET/PATCH | `/api/v1/ai/providers`, `/ai/models`, `/ai/preferences` | Non-secret configuration |
| GET/DELETE | `/api/v1/account/export`, `/api/v1/account` | Export or delete your data |
| GET | `/api/v1/config/providers` | Non-secret provider capabilities |

## Notes

- Without provider keys, the backend uses a clearly labelled `local-template` provider so the full workflow is testable offline. Scores from its evaluation are marked `estimated`, never verified.
- Objective questions use deterministic checking; open answers use rubric evaluation marked as estimated.
- All domain resources are scoped to the authenticated user.
