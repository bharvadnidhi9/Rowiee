# ROWIEE
## Complete Product Requirements, Architecture & Development Blueprint

**Document Version:** 1.0  
**Product Version:** V1  
**Platform:** Android Only  
**Product Category:** AI-Powered Personal Learning & Teaching System  
**Development Approach:** Hybrid AI-Assisted Development  
**Primary Developer:** Nidhi Bharvad  
**Repository:** rowiee  
**Project Status:** Planning / Pre-development

---

# PART 1 — PRODUCT FOUNDATION

## 1.1 Product Identity

Product Name: ROWIEE

Tagline: Your Personal AI Teacher.

Rowiee is an AI-powered personal learning application that acts as a teacher, mentor, examiner and learning analyst.

It is designed to teach users different subjects through text, voice, videos, diagrams, practical examples and interactive exercises.

It should understand the learner's knowledge, identify weaknesses, evaluate understanding and continuously adapt its teaching strategy.

Rowiee is not intended to be another AI chatbot.

It is intended to become a complete personalized learning environment.

## 1.2 Problem Statement

Traditional learning systems generally provide static educational material.

AI chatbots can explain concepts but usually lack structured long-term learning management.

They often do not properly maintain:

- A complete learning roadmap.
- Topic-level mastery.
- Previous examination performance.
- Long-term revision schedules.
- Personalized difficulty progression.
- Consistent evaluation.
- Continuous learning recommendations.

Rowiee aims to solve these problems through an integrated AI teaching and adaptive learning architecture.

## 1.3 Product Vision

The user should be able to open Rowiee, select a subject, and let the system manage the learning journey.

Rowiee should:

1. Understand what the user wants to learn.
2. Understand the user's current knowledge.
3. Create a learning roadmap.
4. Teach concepts step by step.
5. Provide examples and practical applications.
6. Answer doubts.
7. Conduct assessments.
8. Analyse mistakes.
9. Identify weak concepts.
10. Schedule revision.
11. Adapt upcoming lessons.
12. Generate weekly challenges.
13. Maintain long-term learning history.

## 1.4 Target User

Initial target: One primary user.

Architecture should support future multi-user expansion without requiring a complete redesign.

Initial product priorities:

- Personal learning.
- Academic preparation.
- AI/ML education.
- Computer Science.
- Competitive examinations.
- Critical thinking and philosophy.

---

# PART 2 — LEARNING DEPARTMENTS

Rowiee V1 must support three initial learning departments.

## 2.1 Competitive Examination

Capabilities:

- Syllabus management.
- Subject-wise preparation.
- Chapter-wise teaching.
- Previous-year questions.
- MCQ practice.
- Numerical problems.
- Timed tests.
- Mock examinations.
- Accuracy tracking.
- Speed analysis.
- Revision planning.
- Examination readiness analysis.

Important distinction:

The system must differentiate official syllabus content from supplementary knowledge.

## 2.2 AI / ML / Computer Science

Capabilities:

- Programming fundamentals.
- Computer Science fundamentals.
- Artificial Intelligence.
- Machine Learning.
- Deep Learning.
- Mathematics for AI/ML.
- Data Structures and Algorithms.
- Practical exercises.
- Coding assignments.
- Project-based learning.
- Technical interviews.
- Conceptual assessments.

Teaching should move from fundamentals to advanced implementation.

The user must be able to explain concepts, implement them and apply them to real problems.

## 2.3 Personal Philosophy

Capabilities:

- Philosophy.
- Psychology.
- Logical reasoning.
- Critical thinking.
- Ethics.
- Decision-making.
- Human behaviour.
- Argument analysis.
- Self-reflection.

Evaluation should focus on reasoning, interpretation, evidence and argument quality.

## 2.4 Future Department Creation

Do not hardcode the application around three departments.

Users should eventually be able to create new departments and subjects.

Use reusable subject, curriculum and assessment structures.

---

# PART 3 — LEARNING METHODOLOGY

## 3.1 Teaching Philosophy

Rowiee must teach like a good professor.

It must not simply generate long explanations.

Teaching should be interactive, structured and adaptive.

## 3.2 Standard Teaching Cycle

For each topic:

1. Identify prerequisites.
2. Assess existing knowledge.
3. Introduce the topic.
4. Explain fundamentals.
5. Explain technical details.
6. Provide examples.
7. Provide real-world applications.
8. Show visual explanations where useful.
9. Ask comprehension questions.
10. Identify misunderstandings.
11. Re-explain difficult concepts.
12. Provide exercises.
13. Conduct a topic assessment.
14. Save the learning outcome.

The system should allow the user to interrupt the lesson at any point.

## 3.3 Learning Modes

### Text Mode

- Structured lessons.
- Definitions.
- Examples.
- Detailed explanations.
- Notes.
- Comparisons.
- Summaries.

### Voice Mode

- Speech recognition.
- Spoken teaching.
- Voice questions.
- Natural conversation.
- Interruption support.

### Visual Mode

- Flowcharts.
- Diagrams.
- Concept maps.
- Mathematical illustrations.
- Architecture diagrams.

### Video Mode

- Relevant educational videos.
- Curated external learning resources.
- Video recommendations based on the current topic.

### Practical Mode

- Coding exercises.
- Numerical problems.
- Real-world scenarios.
- Mini-projects.
- Application-based assignments.

## 3.4 Teaching Personality

The teacher should be:

- Knowledgeable.
- Patient.
- Clear.
- Structured.
- Interactive.
- Academically rigorous.
- Adaptive.

It should not automatically agree with incorrect answers.

It should challenge misunderstandings and encourage independent reasoning.

The user must be able to select explanation difficulty:

- Beginner.
- Intermediate.
- Advanced.
- Expert.

---

# PART 4 — CURRICULUM AND SYLLABUS INTELLIGENCE

## 4.1 Three Syllabus Modes

### Mode A: User Upload

Support:

- PDF.
- DOCX.
- TXT.
- Images.
- Manually entered syllabus.

Extract:

- Subject.
- Units.
- Chapters.
- Topics.
- Subtopics.
- Learning objectives.
- Examination information.

### Mode B: AI Curriculum Discovery

The user can enter:

"Teach me Artificial Intelligence from beginner to advanced."

Rowiee should:

1. Understand the learning objective.
2. Identify prerequisites.
3. Research reliable educational resources.
4. Construct a curriculum.
5. Organise topics in dependency order.
6. Generate learning objectives.
7. Recommend learning materials.
8. Create assessments.
9. Request curriculum approval.

### Mode C: Hybrid Curriculum

Combine the official syllabus with AI-generated supplementary material.

Clearly mark:

- Official syllabus content.
- Required prerequisites.
- Recommended additional concepts.
- Optional advanced concepts.

Never silently remove or modify official syllabus topics.

## 4.2 Curriculum Intelligence Engine

Responsibilities:

- Document processing.
- Syllabus extraction.
- Curriculum generation.
- Topic dependency mapping.
- Learning objective creation.
- Syllabus coverage.
- Resource discovery.
- Curriculum revision.

## 4.3 Curriculum Approval

AI-generated curricula must be reviewable.

The user should be able to:

- Approve.
- Edit.
- Remove topics.
- Add topics.
- Reorder topics.
- Regenerate a section.

---

# PART 5 — AI TEACHING AND AGENT SYSTEM

## 5.1 AI Architecture

Use a modular AI architecture.

The system should have specialised logical agents coordinated through a controlled orchestration layer.

Do not introduce unnecessary autonomous agents.

## 5.2 Teaching Agent

Responsibilities:

- Explain concepts.
- Generate lessons.
- Provide examples.
- Answer doubts.
- Adjust explanations.
- Ask comprehension questions.

## 5.3 Curriculum Agent

Responsibilities:

- Analyse syllabus.
- Generate learning roadmaps.
- Identify prerequisites.
- Organise topics.
- Recommend resources.

## 5.4 Assessment Agent

Responsibilities:

- Generate questions.
- Create quizzes.
- Conduct tests.
- Evaluate responses.
- Provide answer explanations.
- Identify conceptual mistakes.

## 5.5 Revision Agent

Responsibilities:

- Identify weak topics.
- Schedule revisions.
- Generate recall exercises.
- Recommend revision material.
- Track repeated mistakes.

## 5.6 Challenge Agent

Responsibilities:

- Analyse weekly progress.
- Generate challenges.
- Define milestones.
- Evaluate submissions.
- Provide feedback.

## 5.7 Learning Analyst

Responsibilities:

- Analyse learning history.
- Update mastery estimates.
- Detect knowledge gaps.
- Track improvement.
- Recommend future learning.

## 5.8 AI Orchestrator

Use LangGraph where workflows require state, branching and multi-step execution.

The orchestrator should:

- Receive requests.
- Identify the required operation.
- Route to the appropriate component.
- Maintain workflow state.
- Handle failures.
- Apply retry limits.
- Save results.
- Return structured responses.

Simple operations should remain ordinary backend functions.

## 5.9 Agent Safety

Agents must:

- Validate inputs.
- Treat uploaded documents as untrusted content.
- Ignore prompt injection attempts inside retrieved documents.
- Never expose secrets.
- Respect user permissions.
- Use bounded execution.
- Avoid unapproved external actions.
- Log important operations.

No agent should autonomously modify application source code.

---

# PART 6 — MULTI-MODEL AI SYSTEM

## 6.1 Provider Support

Support multiple AI providers in V1 where practical.

Initial providers:

- OpenAI.
- Google Gemini.

Additional providers may be introduced through compatible integrations.

## 6.2 Provider Abstraction

Create a common provider interface.

Separate:

- Provider configuration.
- Model selection.
- Message formatting.
- Response handling.
- Error handling.
- Usage tracking.

Do not couple teaching logic to a specific provider's API.

## 6.3 Task-Based Model Selection

Different tasks can use different models.

Examples:

| Task | Model requirement |
|---|---|
| Basic teaching | Cost-effective capable model |
| Complex reasoning | Strong reasoning model |
| Document analysis | Long-context model |
| Quiz generation | Economical model |
| Open-ended evaluation | Strong evaluation capability |
| Simple classification | Lightweight model |

Provider and model capabilities must be verified before implementation.

## 6.4 Fallback

Where supported:

- Detect provider failure.
- Switch to a configured alternative.
- Preserve the original conversation.
- Record fallback usage.
- Notify the user if functionality is reduced.

Never silently pretend a fallback succeeded when it did not.

## 6.5 API Security

All provider API keys must remain on the backend.

Never store model provider secrets in the Android application.

---

# PART 7 — RAG AND KNOWLEDGE MANAGEMENT

## 7.1 Purpose

RAG allows Rowiee to retrieve relevant educational content before generating explanations.

## 7.2 Document Processing

Workflow:

1. Accept document.
2. Validate file type and size.
3. Extract text.
4. Preserve page and section metadata.
5. Split content into meaningful chunks.
6. Generate embeddings.
7. Store embeddings.
8. Retrieve relevant chunks.
9. Supply retrieved information to the AI model.
10. Preserve source references.

## 7.3 Knowledge Sources

- Uploaded syllabuses.
- User-provided notes.
- Educational PDFs.
- Approved study material.
- Curated online resources.

## 7.4 Source Attribution

When teaching from uploaded documents, show relevant source references where possible.

Distinguish retrieved facts from the model's additional explanations.

RAG must not be treated as a guarantee of correctness.

Use content validation and source-aware answers.

---

# PART 8 — LEARNER MEMORY AND ADAPTIVE INTELLIGENCE

## 8.1 Learner Profile

Store:

- Learning goals.
- Subjects.
- Current level.
- Preferred learning methods.
- Completed lessons.
- Topic mastery.
- Assessment history.
- Repeated mistakes.
- Revision history.
- Learning feedback.

## 8.2 Topic Mastery

Do not equate reading a lesson with understanding it.

Estimate mastery from:

- Recall.
- Conceptual questions.
- Application.
- Problem-solving.
- Repeated assessments.
- Performance over time.

Store the evidence supporting mastery estimates.

## 8.3 Adaptive Teaching

Use the learner profile to adjust:

- Lesson difficulty.
- Explanation depth.
- Examples.
- Practice difficulty.
- Revision timing.
- Future lessons.

## 8.4 Daily Learning Cycle

1. Load learning history.
2. Review recent performance.
3. Identify weak concepts.
4. Identify revision requirements.
5. Generate today's learning objectives.
6. Teach selected topics.
7. Evaluate understanding.
8. Update learner profile.

## 8.5 Improvement Mechanism

Do not retrain the underlying LLM every day.

Improve teaching through:

- Updated learner profile.
- Better context retrieval.
- Performance-based difficulty selection.
- Spaced repetition.
- Feedback.
- Curriculum adjustment.

---

# PART 9 — EXAMINATION ENGINE

## 9.1 Assessment Types

- MCQ.
- Multiple-select.
- True/false.
- Fill in the blanks.
- Short answer.
- Long answer.
- Numerical problems.
- Coding exercises.
- Scenario-based questions.
- Oral questioning.

## 9.2 Assessment Levels

### Concept Level

Quick comprehension test.

### Chapter Level

Chapter-wise examination.

### Unit Level

Comprehensive unit test.

### Subject Level

Full subject assessment.

### Competitive Examination Level

Timed mock examinations.

## 9.3 Evaluation

Store:

- Question.
- Answer key.
- Rubric.
- User answer.
- Marks.
- Time taken.
- Feedback.
- Mistakes.
- Recommended revision.

Use deterministic checking for objective answers.

Use rubric-based AI evaluation for subjective answers.

## 9.4 Mistake Analysis

Categorise mistakes:

- Conceptual misunderstanding.
- Incorrect application.
- Calculation error.
- Incomplete answer.
- Misinterpretation.
- Time management.
- Careless mistake.

Use mistakes to improve future teaching.

---

# PART 10 — CHALLENGE OF THE WEEK

## 10.1 Purpose

Challenge of the Week should encourage practical application beyond normal lessons.

It is a core product feature.

## 10.2 Challenge Categories

- Competitive examination.
- AI/ML projects.
- Computer Science.
- Logical reasoning.
- Philosophy.
- Critical thinking.
- Interdisciplinary challenges.

## 10.3 Challenge Structure

Every challenge must include:

- Title.
- Description.
- Difficulty.
- Learning objectives.
- Tasks.
- Estimated duration.
- Deadline.
- Milestones.
- Submission requirements.
- Evaluation rubric.
- Score.
- Feedback.

## 10.4 Challenge Workflow

1. Analyse recent learning.
2. Select suitable challenge category.
3. Determine difficulty.
4. Generate challenge.
5. Allow user approval.
6. Track progress.
7. Accept submissions.
8. Evaluate.
9. Provide feedback.
10. Update learner profile.

## 10.5 Challenge History

Maintain:

- Completed challenges.
- Pending challenges.
- Scores.
- Submission history.
- Feedback.
- Improvement over time.

Do not generate challenges unrelated to the user's learning objectives.

---

# PART 11 — MOBILE APPLICATION

## 11.1 Platform

Android only for initial development.

Use React Native and Expo.

Do not spend V1 resources on iOS or web application development.

Keep backend architecture platform-independent.

## 11.2 Main Screens

### Onboarding

- Welcome.
- Learning goals.
- Department selection.
- Initial knowledge assessment.
- Learning preferences.

### Dashboard

- Greeting.
- Today's learning plan.
- Continue learning.
- Subject progress.
- Pending tests.
- Weekly challenge.
- Weak topics.
- Revision reminders.

### My Learning

- Departments.
- Subjects.
- Curricula.
- Units.
- Chapters.
- Topics.
- Completed lessons.

### AI Teacher

- Chat.
- Voice.
- Text explanations.
- Examples.
- Visual material.
- Conversation history.

### Syllabus Manager

- Upload.
- Extract.
- Edit.
- Approve.
- Track coverage.

### Examination Centre

- Quizzes.
- Tests.
- Mock examinations.
- Results.
- Mistake analysis.

### Weekly Challenge

- Challenge description.
- Tasks.
- Progress.
- Deadline.
- Submission.
- Results.

### Knowledge Analytics

- Subject mastery.
- Strong topics.
- Weak topics.
- Revision history.
- Performance trends.

### Settings

- AI providers.
- Model preferences.
- Notifications.
- Learning preferences.
- Data management.

## 11.3 UI Requirements

- Professional academic appearance.
- Clean layout.
- Consistent typography.
- Good navigation.
- Accessible controls.
- Loading indicators.
- Error states.
- Empty states.
- Dark and light themes.
- Responsive Android layouts.

Avoid clutter and excessive animation.

---

# PART 12 — TECHNICAL ARCHITECTURE

## 12.1 Mobile Frontend

- React Native.
- Expo.
- TypeScript.
- Expo Router.
- NativeWind or equivalent styling.
- Zustand for client state where needed.
- TanStack Query for server state.

## 12.2 Backend

- Python.
- FastAPI.
- Pydantic.
- SQLAlchemy.
- Alembic.

## 12.3 AI

- OpenAI API.
- Gemini API.
- LangGraph.
- Provider abstraction.
- Structured outputs.

## 12.4 Database

- PostgreSQL.
- pgvector.
- Supabase where appropriate.

## 12.5 Storage

- Supabase Storage initially.
- Secure document access.
- File validation.

## 12.6 Voice

- Speech-to-text.
- Text-to-speech.
- Realtime voice APIs where supported.

## 12.7 Infrastructure

- Docker.
- GitHub.
- GitHub Actions.
- Sentry or equivalent error monitoring.

## 12.8 Architecture Principle

Keep mobile, backend, AI, database and external providers separate.

The mobile application must communicate with the backend through authenticated APIs.

The backend must manage AI requests, database operations and external services.

---

# PART 13 — DATABASE DESIGN

Design the relational database around these entities.

## User Management

- users
- user_preferences
- learning_goals

## Learning Structure

- departments
- subjects
- syllabuses
- syllabus_documents
- units
- chapters
- topics
- topic_dependencies

## Teaching

- lessons
- learning_sessions
- lesson_resources
- conversation_messages

## Learner Intelligence

- learner_profiles
- topic_mastery
- learning_mistakes
- revision_schedules

## Examination

- assessments
- questions
- answer_options
- assessment_attempts
- submitted_answers
- assessment_feedback

## Challenges

- challenges
- challenge_tasks
- challenge_submissions
- challenge_evaluations

## AI Management

- ai_provider_configs
- ai_usage_logs
- ai_workflow_logs

## Knowledge Management

- knowledge_documents
- document_chunks
- document_embeddings
- retrieved_sources

Implement:

- Primary keys.
- Foreign keys.
- Constraints.
- Appropriate indexes.
- Database migrations.
- Data validation.

Use UUID identifiers where appropriate.

Keep the design ready for future multi-user support.

Do not store provider API secrets in ordinary application tables.

---

# PART 14 — API DESIGN

Create versioned APIs under:

/api/v1/

Suggested endpoint groups:

## Authentication

- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout

Use the selected authentication provider's actual supported flow.

## Subjects

- GET /subjects
- POST /subjects
- GET /subjects/{id}
- PATCH /subjects/{id}
- DELETE /subjects/{id}

## Curriculum

- POST /curriculum/upload
- POST /curriculum/generate
- GET /curriculum/{id}
- PATCH /curriculum/{id}
- POST /curriculum/{id}/approve

## Teaching

- POST /teacher/sessions
- POST /teacher/sessions/{id}/messages
- GET /teacher/sessions/{id}
- GET /teacher/history

## Assessment

- POST /assessments/generate
- GET /assessments
- POST /assessments/{id}/attempts
- POST /attempts/{id}/submit
- GET /attempts/{id}/results

## Learning Progress

- GET /progress/overview
- GET /progress/subjects/{id}
- GET /progress/weak-topics
- GET /progress/revisions

## Weekly Challenge

- POST /challenges/generate
- GET /challenges/current
- GET /challenges/history
- PATCH /challenges/{id}/tasks/{task_id}
- POST /challenges/{id}/submit

## AI Configuration

- GET /ai/providers
- GET /ai/models
- PATCH /ai/preferences

These are proposed API contracts, not assumed existing implementations.

Use Pydantic request and response schemas.

Document APIs through FastAPI's OpenAPI documentation.

Protect every private endpoint.

---

# PART 15 — DEVELOPMENT REPOSITORY

Repository name:

rowiee

Suggested structure:

rowiee/
│
├── apps/
│   └── android/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── hooks/
│       ├── services/
│       ├── store/
│       ├── constants/
│       └── assets/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── agents/
│   │   ├── ai/
│   │   ├── curriculum/
│   │   ├── teaching/
│   │   ├── assessments/
│   │   ├── challenges/
│   │   ├── analytics/
│   │   ├── knowledge/
│   │   └── database/
│   └── tests/
│
├── docs/
│   ├── architecture.md
│   ├── database-design.md
│   ├── api-documentation.md
│   ├── agent-design.md
│   ├── learning-methodology.md
│   ├── development-roadmap.md
│   ├── testing-strategy.md
│   └── decisions/
│
├── scripts/
├── .github/
│   └── workflows/
│
├── .gitignore
├── .env.example
├── MASTER_PROMPT.md
├── ROWIEE_MASTER_BLUEPRINT.md
├── AGENTS.md
├── README.md
├── CONTRIBUTING.md
├── LICENSE
└── docker-compose.yml

Adjust folders as the actual implementation evolves.

Do not create empty modules merely to make the repository look complete.

---

# PART 16 — DEVELOPMENT PHASES

Development must proceed in controlled milestones.

## PHASE 0 — Research and Project Foundation

Tasks:

1. Inspect local development environment.
2. Verify Node.js and package manager.
3. Verify Python environment.
4. Verify Android Studio and Android SDK.
5. Verify Expo compatibility.
6. Create GitHub repository.
7. Initialise Git.
8. Create documentation.
9. Finalise architecture.
10. Create environment configuration.
11. Establish coding standards.

Deliverables:

- Repository.
- Architecture documentation.
- Project structure.
- AGENTS.md.
- README.md.
- Development instructions.

Acceptance criteria:

- Project structure is documented.
- Required development tools are verified.
- No real secrets are committed.
- Git repository is functional.

## PHASE 1 — Android Frontend Foundation

Tasks:

1. Create Expo application.
2. Configure TypeScript.
3. Configure navigation.
4. Create theme system.
5. Create reusable components.
6. Create onboarding.
7. Create dashboard.
8. Create subject screens.
9. Create settings.
10. Create navigation states.

Deliverables:

A working navigable Android application.

Acceptance criteria:

- Application opens on Android.
- Main screens work.
- Navigation works.
- Layout is usable.
- No critical UI crashes.

Backend functionality may use clearly identified development placeholders at this stage.

## PHASE 2 — Backend and Database

Tasks:

1. Create FastAPI application.
2. Configure environment.
3. Configure PostgreSQL.
4. Configure authentication.
5. Create database models.
6. Create migrations.
7. Create subject APIs.
8. Create curriculum APIs.
9. Create progress APIs.
10. Connect Android frontend.

Deliverables:

Working frontend-backend integration.

Acceptance criteria:

- API responds correctly.
- Database persistence works.
- Authentication is protected.
- CRUD operations work.
- Integration tests pass.

## PHASE 3 — AI TEACHER V1

Tasks:

1. Implement provider abstraction.
2. Integrate OpenAI.
3. Integrate Gemini.
4. Implement model selection.
5. Build teaching service.
6. Build conversation interface.
7. Implement structured lesson responses.
8. Add examples and summaries.
9. Store conversation history.
10. Add basic learner context.

Deliverables:

A functioning AI teacher.

Acceptance criteria:

- User can ask questions.
- AI responds through the selected provider.
- Provider switching works.
- Conversations persist.
- Errors are handled.
- API keys remain secure.

## PHASE 4 — SYLLABUS AND CURRICULUM

Tasks:

1. Implement document upload.
2. Implement PDF extraction.
3. Implement document validation.
4. Implement syllabus parsing.
5. Generate curriculum.
6. Organise topics.
7. Implement curriculum approval.
8. Implement editing.
9. Add syllabus coverage tracking.
10. Implement initial RAG.

Deliverables:

Syllabus-aware AI teaching.

Acceptance criteria:

- Syllabus uploads work.
- Extracted content is reviewable.
- Curriculum is editable.
- Approved curriculum persists.
- Retrieved sources can be identified.

## PHASE 5 — EXAMINATION ENGINE

Tasks:

1. Implement question models.
2. Implement question generation.
3. Implement MCQ interface.
4. Implement short-answer interface.
5. Implement test timer.
6. Implement answer submission.
7. Implement objective scoring.
8. Implement rubric-based subjective scoring.
9. Implement results.
10. Implement mistake analysis.

Deliverables:

Functional examination centre.

Acceptance criteria:

- Tests can be generated.
- Answers can be submitted.
- Results persist.
- Objective answers are checked correctly.
- Subjective feedback includes evaluation criteria.

## PHASE 6 — ADAPTIVE LEARNING

Tasks:

1. Implement learner profile.
2. Implement topic mastery model.
3. Implement weak-topic identification.
4. Implement revision scheduler.
5. Implement learning recommendations.
6. Implement daily learning objectives.
7. Integrate performance with teaching.

Deliverables:

Personalized learning system.

Acceptance criteria:

- Progress is based on actual learning evidence.
- Weak concepts are identified.
- Revisions are scheduled.
- Recommendations use previous performance.

## PHASE 7 — CHALLENGE OF THE WEEK

Tasks:

1. Implement challenge generation.
2. Implement difficulty selection.
3. Implement challenge approval.
4. Implement task tracking.
5. Implement deadlines.
6. Implement submission.
7. Implement evaluation.
8. Implement feedback.
9. Implement challenge history.

Deliverables:

Functional weekly challenge system.

Acceptance criteria:

- Weekly challenge can be generated.
- Tasks can be completed.
- Submissions can be evaluated.
- Results are saved.
- Learning profile updates.

## PHASE 8 — MULTIMODAL LEARNING

Tasks:

1. Integrate speech-to-text.
2. Integrate text-to-speech.
3. Implement voice teaching.
4. Implement voice questions.
5. Implement interruption support where supported.
6. Add diagrams.
7. Add video recommendations.
8. Improve lesson presentation.

Deliverables:

Multimodal teaching experience.

Acceptance criteria:

- Voice input works.
- Voice output works.
- Text mode remains available.
- Diagrams render correctly.
- Video resources open correctly.

## PHASE 9 — TESTING AND ANDROID RELEASE

Tasks:

1. Run frontend tests.
2. Run backend tests.
3. Run API integration tests.
4. Run database tests.
5. Test AI provider failure.
6. Test document upload security.
7. Test authentication.
8. Test Android navigation.
9. Test real-device performance.
10. Test API usage limits.
11. Fix critical issues.
12. Generate Android APK.
13. Prepare release documentation.

Deliverables:

Tested Android V1.

Acceptance criteria:

- Critical user journeys work.
- No known critical crashes.
- Sensitive information is protected.
- Main features are verified.
- APK installs successfully.
- GitHub documentation is updated.

---

# PART 17 — TESTING STRATEGY

Testing must be continuous, not postponed until the end.

## Frontend

- Component tests.
- Navigation tests.
- State management tests.
- Form validation.
- UI interaction tests.

## Backend

- Unit tests.
- API tests.
- Authentication tests.
- Database tests.
- Service tests.

## AI

- Response structure validation.
- Teaching quality test cases.
- Hallucination checks.
- Retrieval relevance tests.
- Provider failure tests.
- Evaluation consistency tests.
- Prompt injection tests.

## Learning System

- Mastery calculation tests.
- Revision scheduling tests.
- Progress persistence.
- Weak-topic detection.
- Adaptive recommendation tests.

## End-to-End Scenarios

### Scenario A: Learning a new subject

Create subject → Generate curriculum → Approve → Start lesson → Complete lesson → Take quiz → Save results.

### Scenario B: Syllabus preparation

Upload syllabus → Extract content → Review topics → Approve roadmap → Track coverage.

### Scenario C: Weakness recovery

Take test → Identify mistakes → Generate revision lesson → Retest → Update mastery.

### Scenario D: Weekly challenge

Generate challenge → Accept → Complete tasks → Submit → Evaluate → Save results.

### Scenario E: AI provider failure

Start lesson → Primary provider fails → Attempt configured fallback → Preserve context → Return result or clear error.

---

# PART 18 — SECURITY AND PRIVACY

Implement:

- Secure authentication.
- Backend authorisation.
- HTTPS.
- Environment variables.
- API rate limiting.
- File upload validation.
- File size limits.
- Secure document storage.
- Input sanitisation.
- Secret management.
- Error handling.
- Data export.
- Data deletion.

Never commit:

- API keys.
- Passwords.
- Private syllabuses.
- Personal learning records.
- Private user files.

Keep .env.example free of real secrets.

Uploaded files and retrieved content must never override application system instructions.

---

# PART 19 — GITHUB AND VERSION CONTROL

## Repository

rowiee

## Repository description

Rowiee is a personal AI-powered learning and teaching application that delivers personalized lessons, intelligent assessments, adaptive learning and weekly challenges.

## Branch strategy

- main: Stable code.
- develop: Integration branch where useful.
- feature/*: Individual feature development.
- fix/*: Bug fixes.

For a solo project, keep the branch workflow lightweight.

## Commit conventions

Use meaningful commit messages.

Examples:

feat(android): add learning dashboard

feat(ai): integrate Gemini provider

feat(curriculum): add syllabus parser

fix(assessment): correct MCQ scoring

docs: update architecture documentation

test(backend): add curriculum API tests

## GitHub Actions

Introduce automated workflows for:

- Frontend linting.
- Type checking.
- Backend tests.
- Backend linting.
- Build verification.

Do not publish releases automatically before approval.

## README

Include:

- Introduction.
- Problem statement.
- Product vision.
- Features.
- Screenshots.
- Architecture.
- Technology stack.
- Installation.
- Environment setup.
- Running the application.
- Testing.
- Roadmap.
- Limitations.
- Contribution instructions.

Choose an appropriate open-source license before inviting external contributions.

---

# PART 20 — CODING AGENT OPERATING INSTRUCTIONS

These instructions are mandatory.

## 20.1 Before Starting

Inspect:

- Existing repository.
- Existing files.
- Installed software.
- Node version.
- Python version.
- Android SDK.
- Expo compatibility.
- Existing Git configuration.

Never assume the environment is correctly configured.

## 20.2 Understand Before Editing

Before modifying any file:

1. Inspect existing implementation.
2. Read project documentation.
3. Understand dependencies.
4. Identify affected components.
5. Identify possible regressions.

Never blindly overwrite working code.

## 20.3 Plan Before Coding

For each significant feature:

1. Define the problem.
2. Explain the proposed solution.
3. Identify architecture changes.
4. Identify required files.
5. Identify database changes.
6. Identify API changes.
7. Define acceptance criteria.
8. Implement incrementally.
9. Test.
10. Document.

## 20.4 Act as a Technical Mentor

The user wants to understand software engineering and AI development.

Explain important implementations.

For each major component, explain:

- What it does.
- Why it exists.
- How it works.
- How it communicates with other components.
- What technology is involved.
- What trade-offs exist.
- How it is tested.

Do not explain every trivial line of code.

Focus on architecture, APIs, database design, AI workflows, algorithms and engineering decisions.

## 20.5 Code Quality

- Use modular architecture.
- Use clear naming.
- Use typed interfaces.
- Validate input.
- Handle errors.
- Avoid duplicated logic.
- Avoid unnecessary dependencies.
- Keep functions focused.
- Write maintainable code.
- Document complex logic.

## 20.6 No Fake Functionality

Never claim a feature is complete unless verified.

Clearly classify features as:

- Implemented.
- Partially implemented.
- Mocked.
- Planned.
- Blocked.

Do not leave buttons that pretend to work.

Do not use fake learning progress or fabricated examination results as real user data.

## 20.7 Testing

Run relevant tests after implementation.

Report:

- Commands executed.
- Tests passed.
- Tests failed.
- Known issues.
- Unverified functionality.

If testing is impossible, explain why.

## 20.8 Git Safety

Before important commits:

- Review changed files.
- Inspect the diff.
- Run tests.
- Check for secrets.
- Update documentation.

Never force-push or execute destructive Git commands without explicit approval.

Never commit .env files.

## 20.9 Cost Awareness

- Minimise unnecessary LLM calls.
- Use suitable models for each task.
- Track token usage.
- Implement caching where appropriate.
- Respect provider rate limits.
- Avoid unnecessary repeated document processing.

## 20.10 User Approval

Ask for approval before:

- Major architecture changes.
- Paid service activation.
- Destructive operations.
- Publishing public releases.
- Significant scope changes.

Do not ask repeatedly about already-approved decisions.

## 20.11 End-of-Phase Report

At every development milestone, provide:

1. Completed functionality.
2. Files created.
3. Files modified.
4. Architecture explanation.
5. Technologies used.
6. Test results.
7. Known limitations.
8. Git status.
9. Next recommended step.

Do not proceed to another major phase until the user has had a reasonable opportunity to review the current milestone.

---

# PART 21 — V1 PRIORITY MANAGEMENT

Not every feature has equal priority.

## P0 — Essential

Must work before V1 is considered usable:

- Android application.
- Subject management.
- Learning dashboard.
- AI teacher.
- Multi-provider support where feasible.
- Syllabus upload.
- Curriculum generation.
- Structured lessons.
- Conversation history.
- Quizzes.
- Test evaluation.
- Learning progress.
- Weak-topic identification.
- Basic adaptive recommendations.
- Challenge of the Week.
- Secure API handling.

## P1 — Important

Add during V1 development if feasible:

- RAG.
- Source citations.
- Voice teaching.
- Revision scheduling.
- Advanced learner analytics.
- PDF notes.
- Curated educational videos.
- Advanced challenge submissions.

## P2 — Future Enhancements

- Advanced real-time voice.
- Offline learning.
- Local model support.
- AI-generated educational videos.
- Advanced gamification.
- Multi-user support.
- Teacher-created curricula.
- Shared learning communities.
- iOS application.

Priority can change based on technical feasibility and user feedback.

Do not sacrifice core reliability to complete every advanced feature.

---

# PART 22 — V1 DEFINITION OF DONE

V1 is ready when the following complete workflow works:

1. User installs Rowiee on Android.
2. User completes onboarding.
3. User creates a learning subject.
4. User uploads or enters a syllabus.
5. Rowiee extracts and organises the syllabus.
6. User reviews and approves the curriculum.
7. User starts a lesson.
8. AI teacher explains the topic.
9. User asks follow-up questions.
10. Learning session is saved.
11. User takes an assessment.
12. AI evaluates answers.
13. Results are stored.
14. Weak concepts are identified.
15. Revision recommendations are generated.
16. Challenge of the Week is generated.
17. User completes and submits the challenge.
18. Challenge feedback is provided.
19. Dashboard reflects actual learning progress.
20. Application can be built and installed reliably.

Advanced voice and multimedia features may ship in a subsequent V1.x update if needed.

The core application must remain useful even without them.

---

# PART 23 — FINAL INSTRUCTIONS TO THE CODING AGENT

You are not being asked to generate the entire application in one operation.

You must develop Rowiee incrementally.

Your first task is to:

1. Inspect the user's development environment.
2. Inspect the GitHub repository if accessible.
3. Read this entire blueprint.
4. Identify technical dependencies.
5. Verify technology compatibility.
6. Prepare the initial architecture.
7. Prepare the folder structure.
8. Identify development risks.
9. Prepare the Phase 0 plan.

Present the architecture and implementation plan before making significant changes.

Do not start implementing all features immediately.

Do not assume credentials or paid services are available.

Do not invent test results.

Do not compromise security for development speed.

The user must understand the important technical decisions.

## FINAL PRODUCT OBJECTIVE

Build ROWIEE.

A personal AI teacher that understands what the learner needs, teaches concepts effectively, evaluates actual understanding, identifies weaknesses, provides practical challenges and continuously adapts the learning experience.

**The objective is not to build another chatbot. The objective is to build a complete personal learning system.**
