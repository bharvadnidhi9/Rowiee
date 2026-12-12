# API documentation

Base URL (local): `http://10.0.2.2:8000` from the Android emulator, `http://localhost:8000` from a host machine.

## Implemented

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/health` | Liveness check with service name and version | No |

Example response:

```json
{"status": "ok", "service": "rowiee-api", "version": "1.0.0"}
```

Interactive OpenAPI documentation is served at `/docs` when the backend runs.

## Planned endpoints (not implemented)

| Group | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh` |
| Curriculum | `POST /syllabus/upload`, `GET /subjects`, `POST /curriculum/generate`, `POST /curriculum/approve` |
| Learning | `POST /lessons/generate`, `GET /sessions`, `GET /topics/{id}/mastery` |
| Assessment | `POST /assessments/generate`, `POST /assessments/{id}/attempts`, `GET /assessments/{id}/results` |
| Analytics | `GET /analytics/weak-topics`, `GET /analytics/plan/today` |
| Challenges | `POST /challenges/generate`, `POST /challenges/{id}/accept`, `POST /challenges/{id}/submit` |
| Configuration | `GET /config/providers` (capabilities only, never keys) |

Planned endpoints must not be treated as available until their phase is complete and tested.
