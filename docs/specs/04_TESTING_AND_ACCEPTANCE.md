# ROWIEE --- Testing and Acceptance Plan

**Version:** 1.0\
**Status:** Quality baseline for implementation

------------------------------------------------------------------------

## 1. Testing objectives

Verify that ROWIEE: - Works reliably on Android and web. - Protects
learner data. - Teaches accurately and transparently. - Uses approved
curriculum and source material. - Evaluates assessments consistently. -
Adapts plans based on evidence. - Handles provider failures and usage
limits. - Does not lose progress during synchronization.

Testing must cover both conventional software quality and AI-specific
behaviour.

## 2. Testing layers

  -----------------------------------------------------------------------
  Layer                   Scope                   Examples
  ----------------------- ----------------------- -----------------------
  Unit                    Individual functions    Mastery update, planner
                                                  allocation

  Integration             Connected services      API + database,
                                                  upload + extraction

  Contract                API/provider schemas    Request validation,
                                                  structured AI output

  End-to-end              User journeys           Sign up to lesson to
                                                  assessment

  UI                      Visual and interaction  Navigation, keyboard,
                                                  screen sizes

  AI quality              Teaching and grading    Accuracy, relevance,
                                                  rubric consistency

  Security                Data and access         Authorization, secrets,
                                                  prompt injection

  Performance             Latency and scale       Concurrent lessons,
                                                  upload processing

  Release                 Real devices/build      APK install, app
                                                  startup, crash checks
  -----------------------------------------------------------------------

## 3. Functional test scenarios

### Accounts and authorization

-   User can register, sign in and sign out.
-   Invalid credentials produce safe errors.
-   Protected endpoints reject unauthenticated requests.
-   User A cannot access User B's curricula, files, lessons, attempts or
    progress.
-   Account export and deletion follow documented behaviour.

### Curriculum

-   Valid PDF/DOCX/TXT uploads are processed.
-   Unsupported files and oversized uploads are rejected safely.
-   Extraction errors are visible and recoverable.
-   Unit/topic hierarchy is editable before approval.
-   Source URL, retrieval date and verification status are retained.
-   A discovered DDCET syllabus is not labelled official without an
    official source.
-   Curriculum edits create a version or clear audit trail.
-   Replacing a curriculum does not silently delete previous progress.

### Teaching

-   All three modes produce distinguishable teaching behaviour.
-   Beginner mode defines prerequisites and terminology.
-   Professor mode provides appropriate depth.
-   Socratic mode asks questions and uses progressive hints.
-   Teacher uses relevant curriculum context.
-   Teacher admits uncertainty and does not invent citations.
-   A learner can ask for a simpler explanation or another example.
-   Interrupted streaming can be retried without duplicating stored
    messages.

### Assessment

-   Objective questions have validated answer keys.
-   Objective grading is deterministic.
-   Descriptive answers are evaluated against a visible rubric.
-   Semantically valid answers are not rejected solely due to wording
    differences.
-   Results show explanations and topic mapping.
-   Timed assessments handle expiry and submission consistently.
-   Duplicate submissions are idempotent or safely rejected.
-   Learner can report a questionable question or evaluation.

### Progress and adaptation

-   Lesson completion alone does not mark a topic mastered.
-   Assessment evidence updates the relevant topic.
-   Confidence ratings remain distinct from measured mastery.
-   Weak topics are prioritized appropriately.
-   Revision due dates are calculated consistently.
-   A missed study day does not erase progress.
-   A generated plan respects available study time and user preferences.
-   The system explains why topics were selected.

### Challenge of the Week

-   Challenge has a measurable objective, tasks, deadline and rubric.
-   Learner can accept, skip or regenerate it.
-   Task completion is persisted.
-   Submitted work is evaluated against the stated rubric.
-   Challenge difficulty changes only according to configured rules.

### Reminders

-   User can set, pause and disable reminders.
-   Quiet hours are respected.
-   Permission denial does not break the app.
-   Notification content does not expose sensitive details by default.
-   Time zone and daylight-saving behaviour are handled appropriately.

### Provider and cost handling

-   OpenAI adapter works with configured credentials.
-   Gemini adapter works with configured credentials.
-   Provider failure produces a clear recoverable state.
-   Fallback occurs only for supported tasks.
-   Usage is recorded with provider/model/task metadata.
-   Configured usage limits are enforced.
-   No provider key is present in frontend bundles, APK assets or Git
    history.

## 4. AI quality evaluation

Create a versioned evaluation dataset for each domain. Include expected
concepts, acceptable answers, common misconceptions and source
references.

### Teaching quality dimensions

Score each response on: - Factual accuracy. - Alignment with learning
objective. - Clarity and structure. - Appropriate difficulty. - Example
relevance. - Completeness without unnecessary verbosity. - Source
faithfulness. - Appropriate uncertainty.

### Assessment quality dimensions

Check: - Question unambiguously tests the stated objective. - Difficulty
matches its label. - One defensible answer exists for single-answer
questions. - Distractors are plausible but not misleading. - Answer key
is correct. - Rubric covers essential concepts. - No unsupported claims
or fabricated source attribution.

### Evaluation methodology

-   Maintain a human-reviewed gold set.
-   Run regression evaluations when prompts, models or retrieval logic
    change.
-   Compare provider outputs on the same test cases.
-   Sample AI-graded responses for human review.
-   Track learner-reported grading disputes.
-   Do not use a single model's self-reported confidence as proof of
    correctness.

## 5. DDCET-specific validation

-   Confirm current exam name, syllabus, pattern, eligibility, dates and
    official notices from the relevant Gujarat authority before
    presenting them as current.
-   Record source URL and retrieval date.
-   Keep historical papers clearly labelled by year.
-   Verify question provenance and answer keys.
-   Do not fabricate previous-year questions.
-   Clearly label generated practice questions as AI-generated practice,
    not official past questions.
-   Validate timed mock behaviour against the selected exam
    configuration.
-   Allow the learner to update the exam cycle or syllabus version.

## 6. Security test checklist

-   Authentication and authorization tests for every user-owned
    resource.
-   Cross-user access and IDOR tests.
-   SQL injection and unsafe query tests.
-   XSS and unsafe markdown/rendering tests.
-   CSRF protections where applicable.
-   Rate limiting for login, upload and AI routes.
-   File type, size and content validation.
-   Malware scanning or safe processing controls where available.
-   Prompt-injection tests using malicious uploaded documents and
    retrieved chunks.
-   Secret scanning before every push.
-   Dependency vulnerability scanning.
-   HTTPS and secure cookie/token configuration.
-   Log redaction tests.
-   Backup and restore test.
-   Account deletion and derived embedding deletion test.

## 7. Performance and reliability

Define measurable targets after establishing a baseline on the selected
hosting tier. At minimum, test: - App cold start and navigation. -
Dashboard load with realistic data. - API latency under normal and peak
test load. - Streaming response recovery. - Upload and document
indexing. - Assessment submission under retry. - Background job retry
and dead-letter handling. - Database backup restoration. - Sync under
intermittent connectivity.

Do not claim performance targets are met without recorded measurements.

## 8. Android and web device testing

### Android

-   Install and upgrade APK.
-   Sign in and sign out.
-   Test small and large screen sizes.
-   Test keyboard interactions in lesson chat and forms.
-   Test microphone permission allow/deny.
-   Test notification permission allow/deny.
-   Test background/resume behaviour.
-   Test offline and reconnect flows.
-   Verify back navigation and safe areas.
-   Check crash logs and battery/network behaviour.

### Web

-   Test current supported Chrome, Firefox and Edge versions.
-   Test responsive widths.
-   Test keyboard-only navigation.
-   Test focus order and screen-reader labels.
-   Test refresh/deep links and expired sessions.
-   Test upload and download behaviour.

## 9. Release gates

A release candidate must satisfy all of the following:

### Functional gate

-   All critical user journeys pass.
-   No unresolved critical or high-severity defects.
-   Data persistence and synchronization verified.

### AI quality gate

-   Gold-set evaluations meet thresholds agreed by the project owner.
-   No known critical hallucination in official exam claims.
-   Rubric-based grading is labelled and reviewable.
-   Provider fallback and cost controls tested.

### Security gate

-   No secrets in source, build artifacts or Git history.
-   Cross-user authorization tests pass.
-   Upload and prompt-injection controls pass.
-   Dependency and static checks reviewed.

### Platform gate

-   APK installs and launches on selected Android test devices.
-   Core flows work on Android and web.
-   Permission and offline states are usable.

### Operational gate

-   Production environment variables documented.
-   Database migrations reviewed.
-   Backup/restore procedure documented.
-   Monitoring and error reporting configured.
-   Privacy policy and user-facing disclosures prepared before public
    release.

## 10. Suggested automated test structure

``` text
tests/
  unit/
    test_mastery.py
    test_planner.py
    test_revision.py
    test_cost_limits.py
  integration/
    test_auth.py
    test_curriculum_upload.py
    test_teaching_workflow.py
    test_assessment_workflow.py
    test_provider_fallback.py
  security/
    test_user_isolation.py
    test_upload_validation.py
    test_prompt_injection.py
    test_secret_exposure.py
  ai_evals/
    teaching_quality/
    question_quality/
    grading_consistency/
    ddcet_source_accuracy/
  e2e/
    onboarding.spec.ts
    syllabus.spec.ts
    lesson.spec.ts
    assessment.spec.ts
    challenge.spec.ts
```

Use the project's chosen test frameworks and add reproducible commands
to the README.

## 11. Definition of Done

A feature is done only when: - Requirements and edge cases are
documented. - UI states are implemented. - Backend validation and
authorization exist. - Tests cover normal, failure and boundary cases. -
Error handling is understandable. - Accessibility has been considered. -
Documentation is updated. - No secrets or private data are committed. -
Changes are committed and pushed to the intended GitHub repository.

## 12. OpenCode implementation instructions

OpenCode must: 1. Inspect the connected GitHub identity and confirm the
target account before creating a repository. 2. Create a new repository
named `rowiee` under that account, unless the owner chooses another
available name. 3. Ask for confirmation if repository creation or
visibility requires a choice not already authorized. 4. Initialize the
project with a clear monorepo structure, for example `apps/mobile`,
`backend`, `docs` and `tests`. 5. Add these four specification documents
under `docs/specs/`. 6. Implement incrementally in small, reviewable
milestones. 7. Run relevant tests before committing. 8. Use meaningful
commit messages and push to the created repository. 9. Never commit
`.env`, API keys, access tokens, service-role keys, private user data or
generated secrets. 10. Provide setup instructions, environment variable
examples, architecture notes and APK build instructions. 11. Generate a
debug APK for initial testing; do not claim a production release is
ready without completing release gates. 12. Report the repository URL,
completed milestones, test results, known limitations and exact APK
artifact location.

If GitHub access is unavailable or repository creation fails, stop
before pretending the repository exists. Explain the blocker and provide
the exact manual action needed.
