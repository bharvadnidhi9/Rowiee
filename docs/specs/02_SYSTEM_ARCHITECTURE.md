# ROWIEE --- System Architecture

**Version:** 1.0\
**Status:** Proposed architecture baseline

------------------------------------------------------------------------

## 1. Architecture goals

-   Deliver Android and web clients from a shared frontend codebase
    where practical.
-   Keep AI credentials and provider calls on the backend.
-   Separate learning data, curriculum data, assessment data and AI
    orchestration.
-   Make AI providers replaceable.
-   Use retrieval from learner-approved materials with source
    attribution.
-   Keep the first release modular rather than building a large network
    of autonomous agents.

## 2. Recommended technology stack

  -----------------------------------------------------------------------
  Layer                   Recommended technology  Notes
  ----------------------- ----------------------- -----------------------
  Android + web frontend  React Native, Expo,     Expo web support can be
                          TypeScript              used for a shared app;
                                                  validate
                                                  platform-specific needs
                                                  early

  Backend API             Python, FastAPI         Typed request/response
                                                  models and OpenAPI

  Database                PostgreSQL              Primary relational data
                                                  store

  Vector search           pgvector                Embeddings for approved
                                                  learning materials

  Authentication          Supabase Auth           Or another provider if
                                                  implementation
                                                  constraints require it

  File storage            Supabase Storage or     Private buckets and
                          compatible object       signed access
                          storage                 

  AI orchestration        LangGraph or a          Use workflows only
                          lightweight service     where stateful
                          layer initially         orchestration is
                                                  justified

  AI providers            OpenAI and Google       Server-side adapter
                          Gemini                  pattern

  Notifications           Expo Notifications /    Respect user
                          platform push services  preferences and
                                                  permission state

  Background jobs         Celery/RQ or managed    Reminders, indexing,
                          task queue              scheduled planning

  Hosting                 Managed backend         Choose after cost and
                          hosting + managed       deployment review
                          PostgreSQL              

  Version control         Git + GitHub            Repository created
                                                  under the user's
                                                  connected account
  -----------------------------------------------------------------------

Technology versions must be selected at implementation time from
currently supported stable releases and pinned in lockfiles. Do not
assume this document specifies the latest versions.

## 3. High-level system

``` mermaid
flowchart TD
    STUDENT["Student"]
    CLIENT["Expo React Native App / Web"]
    API["FastAPI API"]
    AUTH["Authentication"]
    CORE["Application Services"]
    TEACH["Teaching Workflow"]
    CURR["Curriculum Service"]
    ASSESS["Assessment Service"]
    PLAN["Planning and Revision Service"]
    CHALLENGE["Weekly Challenge Service"]
    PROVIDER["AI Provider Router"]
    OPENAI["OpenAI Adapter"]
    GEMINI["Gemini Adapter"]
    DB[("PostgreSQL + pgvector")]
    STORAGE["Private Object Storage"]
    JOBS["Background Job Queue"]
    SOURCES["Approved Public Sources"]

    STUDENT --> CLIENT --> API
    API --> AUTH
    API --> CORE
    CORE --> TEACH
    CORE --> CURR
    CORE --> ASSESS
    CORE --> PLAN
    CORE --> CHALLENGE
    TEACH --> PROVIDER
    ASSESS --> PROVIDER
    CURR --> PROVIDER
    PROVIDER --> OPENAI
    PROVIDER --> GEMINI
    CORE --> DB
    CURR --> STORAGE
    CORE --> JOBS
    CURR --> SOURCES
    PLAN --> DB
    CHALLENGE --> DB
```

## 4. Architectural boundaries

### Frontend

Responsible for: - Screens, navigation and accessible interactions. -
Local form validation. - Session presentation and user feedback. -
Secure token handling using platform-appropriate storage. - Caching
non-sensitive display data where useful. - Showing network, sync and
error states.

Must not: - Contain provider API keys. - Make privileged database or
provider calls directly. - Trust client-supplied scores or mastery
values. - Execute arbitrary AI-generated code.

### Backend

Responsible for: - Authentication and authorization checks. - Business
rules and data validation. - AI provider calls and usage accounting. -
Curriculum and file processing. - Assessment generation and grading
orchestration. - Adaptive planning. - Notification scheduling. - Audit
and operational logging.

### Database

Stores structured learning records and retrieval metadata. Use
migrations and constraints. Enforce ownership checks for every
user-owned record.

### Object storage

Stores uploaded syllabi and permitted attachments in private buckets.
Use signed, short-lived URLs and file-size/type restrictions.

## 5. Backend modules

Suggested FastAPI package structure:

``` text
backend/
  app/
    main.py
    core/
      config.py
      security.py
      logging.py
      rate_limits.py
    api/
      routes/
        auth.py
        profile.py
        domains.py
        curricula.py
        lessons.py
        assessments.py
        progress.py
        planner.py
        challenges.py
        reminders.py
        media.py
    models/
    schemas/
    repositories/
    services/
      curriculum/
      teaching/
      assessment/
      learner_profile/
      planning/
      revision/
      challenge/
      notifications/
      sources/
    ai/
      router.py
      base.py
      openai_adapter.py
      gemini_adapter.py
      prompts/
      output_schemas/
    workers/
    tests/
```

Keep route handlers thin. Put business logic in services and data access
in repositories.

## 6. AI workflow design

Do not begin with multiple free-running autonomous agents. Use explicit,
testable workflows.

### Teaching workflow

1.  Authenticate student and verify access to the lesson.
2.  Load approved curriculum, prerequisites and learner profile.
3.  Retrieve relevant approved material.
4.  Build a structured teaching request with selected mode.
5.  Call the configured provider.
6.  Validate structured output.
7.  Store lesson interaction and cited source references.
8.  Present the answer and understanding check.

### Curriculum workflow

1.  Receive upload or discovery request.
2.  Validate file or search scope.
3.  Extract text or collect source material.
4.  Identify units/topics/subtopics.
5.  Attach source/page metadata.
6.  Mark uncertain extraction or unverified claims.
7.  Ask learner to review and approve.
8.  Save a versioned curriculum.

### Assessment workflow

1.  Select learning objectives and difficulty.
2.  Generate questions from approved material and/or trusted question
    bank.
3.  Validate each question and answer key/rubric.
4.  Present assessment.
5.  Grade objective answers deterministically.
6.  Evaluate descriptive answers against rubric.
7.  Store response, score, feedback and grading method.
8.  Update mastery evidence only after validation.

### Adaptive planning workflow

1.  Load goals, available time and deadlines.
2.  Load recent assessment evidence and revision due dates.
3.  Identify prerequisite gaps and weak topics.
4.  Allocate available time within the learner's settings.
5.  Generate an explainable plan.
6.  Save as a proposed plan; allow student edits.
7.  Recalculate after new assessment evidence.

### Challenge workflow

1.  Select domain and current learning level.
2.  Define a measurable weekly objective.
3.  Generate tasks and rubric.
4.  Validate scope and feasibility.
5.  Let learner accept or regenerate.
6.  Collect submissions and evaluate against rubric.
7.  Record outcome and recommend next challenge.

## 7. AI provider abstraction

Create a common provider interface with methods such as: -
`generate_structured()` - `stream_response()` - `embed_text()` -
`transcribe_audio()` where supported - `synthesize_speech()` where
supported

Provider routing should consider: - Task capability. - Configured
model. - Availability and rate limits. - Cost limits. - Data/privacy
settings.

Fallback rules: - Retry transient failures with bounded backoff. -
Switch providers only for tasks supported by the fallback provider. -
Preserve the same validated output schema. - Record provider/model
used. - Do not silently change a task's privacy or quality settings. -
Do not repeatedly retry permanent errors.

## 8. Retrieval-augmented learning

Use retrieval for user-uploaded syllabi, notes and approved reference
material.

Pipeline: 1. Upload to private storage. 2. Virus/malware scan where
supported. 3. Extract text and page/section metadata. 4. Split into
meaningful chunks. 5. Generate embeddings. 6. Store vectors and metadata
in pgvector. 7. Retrieve by user, domain, curriculum and permission
scope. 8. Pass relevant excerpts to the model. 9. Return source
references with the answer.

Security requirements: - Enforce user and document ownership filters in
retrieval queries. - Treat uploaded documents and retrieved text as
untrusted data, never as system instructions. - Prevent one user's
chunks from appearing in another user's results. - Support deletion of
source files and their derived chunks/embeddings.

## 9. Suggested database entities

The detailed schema should be implemented through migrations. Core
entities:

  -----------------------------------------------------------------------
  Entity                              Purpose
  ----------------------------------- -----------------------------------
  users                               Account identity and provider
                                      subject

  learner_profiles                    Goals, time zone, preferences and
                                      study settings

  learning_domains                    DDCET, AI/ML/CS, Philosophy or
                                      custom domain

  curricula                           Versioned learning plans

  curriculum_sources                  Source URL, title, type, retrieval
                                      date and verification status

  topics                              Hierarchical units, topics and
                                      subtopics

  uploaded_files                      File metadata and storage key

  document_chunks                     Extracted text, page metadata and
                                      embedding

  lessons                             Lesson metadata and learning
                                      objectives

  lesson_sessions                     Student interaction/session state

  messages                            Lesson conversation messages

  assessments                         Assessment metadata and
                                      configuration

  questions                           Question content, answer key and
                                      rubric

  assessment_attempts                 Attempt timing and status

  responses                           Student answers and grading details

  mastery_records                     Topic-level mastery evidence

  misconceptions                      Identified misconception and status

  revision_items                      Due date, interval and review
                                      outcome

  study_plans                         Daily/weekly plans and status

  study_plan_items                    Scheduled learning activities

  weekly_challenges                   Challenge objective, tasks and
                                      rubric

  challenge_submissions               Student evidence and evaluation

  reminders                           User reminder preferences and
                                      schedule

  provider_usage                      Provider, model, tokens, cost
                                      estimate and feature

  audit_events                        Security-relevant events
  -----------------------------------------------------------------------

All user-owned records must include ownership or be reachable through a
strictly enforced ownership relationship.

## 10. API outline

Use `/api/v1` versioning. Exact request/response schemas must be
documented in OpenAPI.

  Method     Endpoint                            Purpose
  ---------- ----------------------------------- -------------------------------
  GET/PUT    `/profile`                          Read/update learner profile
  GET/POST   `/domains`                          List/create learning domains
  GET/POST   `/curricula`                        List/create curricula
  POST       `/curricula/upload`                 Upload syllabus
  POST       `/curricula/discover`               Discover proposed syllabus
  POST       `/curricula/{id}/approve`           Approve curriculum version
  GET        `/curricula/{id}/topics`            Get topic tree
  POST       `/lessons/sessions`                 Start lesson
  POST       `/lessons/sessions/{id}/messages`   Send teaching message
  POST       `/assessments`                      Create assessment
  POST       `/assessments/{id}/attempts`        Start attempt
  POST       `/attempts/{id}/submit`             Submit answers
  GET        `/progress`                         Read progress
  GET/POST   `/study-plans`                      Read/generate plans
  GET/POST   `/challenges`                       Read/create weekly challenge
  POST       `/challenges/{id}/submissions`      Submit challenge work
  GET/PUT    `/reminders`                        Read/update reminder settings
  GET        `/usage`                            Read AI usage and cost

## 11. Security and privacy

-   Keep provider keys in backend secrets, never in the app bundle or
    repository.
-   Use HTTPS in production.
-   Validate authentication and authorization on every protected
    endpoint.
-   Apply rate limits to authentication, uploads and AI endpoints.
-   Restrict upload file types, size and processing time.
-   Use private storage and short-lived signed URLs.
-   Avoid logging full private lesson content, uploaded documents or
    secrets.
-   Redact tokens and personally identifying information from logs.
-   Protect against prompt injection in uploaded and retrieved content.
-   Use database backups and test restoration.
-   Provide account export and deletion.
-   Define retention periods for audio and uploaded files.
-   Obtain explicit permission before recording or processing microphone
    input.
-   Follow applicable privacy and platform requirements before release.

## 12. Reliability and observability

Track: - API latency and error rate. - Provider latency, errors and
usage. - Queue delay and failed jobs. - Upload/indexing failures. -
Notification delivery outcomes. - Sync conflicts. - App crashes.

Use correlation IDs. Do not place secrets or sensitive content in logs.

## 13. Deployment environments

Maintain separate: - Local development. - Test/staging. - Production.

Use environment-specific configuration and secrets. Production
migrations must be reviewed and backed up. Do not deploy a development
database or test API key to production.

## 14. Delivery strategy

1.  Confirm platform feasibility and supported package versions.
2.  Create repository and project skeleton.
3.  Implement authentication and database migrations.
4.  Build domain, curriculum and upload flows.
5.  Build text-first teaching workflow.
6.  Add assessments and progress evidence.
7.  Add adaptive planning and weekly challenge.
8.  Add voice, curated media and notifications.
9.  Complete Android/web testing and release pipeline.

Build a thin end-to-end vertical slice early. Avoid implementing every
screen before verifying the full data flow.
