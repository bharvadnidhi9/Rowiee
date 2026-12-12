# Database design

The schema is designed for PostgreSQL with pgvector; SQLite is a development-only fallback for non-vector tables. All domain tables include `user_id` so multi-user support does not require a rewrite.

## Entity groups

| Group | Tables |
|---|---|
| Identity | `Users`, `UserPreferences`, `AIProviders`, `AIUsageLogs` |
| Curriculum | `Departments`, `Subjects`, `Syllabuses`, `SyllabusDocuments`, `Units`, `Chapters`, `Topics`, `TopicDependencies`, `LearningResources` |
| Learning | `Lessons`, `LearningSessions`, `LearnerProfiles`, `TopicMastery`, `RevisionSchedules` |
| Assessment | `Assessments`, `Questions`, `AssessmentAttempts`, `Answers`, `LearningMistakes` |
| Challenges | `Challenges`, `ChallengeTasks`, `ChallengeSubmissions`, `ChallengeEvaluations` |

## Design rules

- Primary keys are UUIDs (`uuid` on Postgres; text UUID on SQLite).
- Foreign keys are explicit; `ON DELETE` behaviour is chosen per relationship (audit-like records use `RESTRICT`).
- `TopicDependencies` is a directed acyclic graph; cycles are rejected in application logic.
- Mastery stores **evidence records and a documented calculation input**, never arbitrary percentages.
- Assessment attempts store questions, correct answers/rubrics, responses, marks, time taken, feedback, incorrect concepts and suggested revision.
- API credentials are never stored in ordinary tables; `AIProviders` stores non-secret configuration only.
- Indexes: `(user_id, subject_id)`, `(topic_id, status)`, `(due_at)` on revisions, `(created_at)` on attempts and usage logs.
- All schema changes go through Alembic migrations.

## Implementation status

No migration exists yet. Phase 2 introduces the first Alembic revision with identity, curriculum and progress tables; phases 3–7 add the remaining groups in separate migrations.
