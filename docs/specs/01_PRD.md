# ROWIEE --- Product Requirements Document (PRD)

**Version:** 1.0\
**Status:** Requirements baseline for design and implementation\
**Product:** ROWIEE --- Personal AI Learning Teacher\
**Primary platform:** Android application\
**Secondary platform:** Responsive web application

------------------------------------------------------------------------

## 1. Product vision

ROWIEE is a personal AI-powered learning environment that teaches,
tests, tracks, and adapts to an individual learner. It should behave
like a capable teacher: explain concepts, use examples, check
understanding, identify misconceptions, and adjust the next learning
steps.

The product must optimize for **demonstrated understanding**, not time
spent in the app or lessons marked complete.

## 2. Target learner and learning domains

The initial learner profile is a Diploma-to-Degree Computer Engineering
student preparing for Gujarat DDCET and developing broader technical and
reasoning skills.

ROWIEE supports three separate learning environments:

1.  **DDCET preparation**
    -   Gujarat Diploma to Degree Common Entrance Test.
    -   Computer Engineering diploma background.
    -   Official syllabus-led preparation, subject/topic tracking,
        practice and mock tests.
    -   Syllabus details, exam pattern, dates and eligibility must be
        verified against current official sources. Do not assume that
        historical exam rules remain current.
2.  **AI / ML / Computer Science**
    -   Beginner-to-advanced concept learning.
    -   Programming and practical exercises.
    -   Project-based learning and technical assessments.
    -   Learning roadmaps should be adjustable to the learner's goals
        and current knowledge.
3.  **Personal philosophy**
    -   Critical thinking, logic, reasoning, philosophy,
        psychology-informed decision-making and reflection.
    -   Teach competing viewpoints fairly.
    -   Distinguish facts, interpretations, assumptions and opinions.
    -   Encourage reasoned arguments rather than prescribing beliefs.

Each domain has its own curriculum and progress, while a shared learner
profile can inform teaching preferences and overall study planning.

## 3. Product goals

-   Teach using structured, understandable text as the primary learning
    format.
-   Support voice-based learning and curated video resources.
-   Offer Beginner, Professor and Socratic teaching modes.
-   Accept a learner-provided syllabus or discover one from reliable
    sources.
-   Track topic-level mastery and misconceptions.
-   Generate and evaluate quizzes, descriptive answers, practical tasks
    and mock exams.
-   Produce an adaptive next-day learning plan.
-   Provide daily reminders, with user-controlled notification settings.
-   Run a meaningful Challenge of the Week.
-   Work on Android and web with synchronized account data.

## 4. Non-goals for the first release

-   Training or fine-tuning foundation models automatically.
-   Allowing an AI agent to modify its own production code or
    permissions.
-   Guaranteed offline AI tutoring.
-   Generating full-length AI videos as a core requirement.
-   Replacing official exam notifications, teachers, textbooks or
    professional academic guidance.
-   Autonomous actions that spend money, publish content or contact
    people without user approval.

## 5. User roles

### Student

The initial and primary role. Can manage learning domains, upload
materials, study, take assessments, view progress and configure
reminders.

### Administrator

A restricted operational role for managing system configuration and
reviewing service health. Administrative capabilities must not expose
private learner content by default.

## 6. Core user journeys

### 6.1 First-time setup

1.  Create an account or sign in.
2.  Select learning domains.
3.  Set goals, daily availability and preferred reminder time.
4.  Complete a short baseline diagnostic or mark the learner's starting
    level.
5.  Add a syllabus by upload, discovery or custom roadmap.
6.  Review and approve the generated curriculum before it becomes the
    active plan.

### 6.2 Syllabus upload

1.  Upload PDF, DOCX, TXT or supported image files.
2.  Extract text and identify units, topics and subtopics.
3.  Show the extracted structure and flag uncertain text.
4.  Let the student edit and approve it.
5.  Preserve the original file and link extracted topics to its
    source/page where possible.

### 6.3 Syllabus discovery

1.  Student enters an exam or learning goal.
2.  ROWIEE searches approved public sources.
3.  Prefer official exam authority, university or institution sources.
4.  Display source title, URL, retrieval date and
    confidence/verification status.
5.  Student reviews the proposed syllabus before activation.
6.  If an official source cannot be found, clearly label the result as
    provisional and ask for a supplied syllabus rather than inventing
    official details.

### 6.4 Learning session

1.  Student chooses a domain and lesson.
2.  Teacher identifies the learning objective and prerequisites.
3.  Teach in the selected mode.
4.  Include examples, visual aids or curated media when useful.
5.  Ask short understanding checks.
6.  Provide practice.
7.  Record the learner's answers and evidence of understanding.
8.  Recommend a next step or revision.

### 6.5 Assessment and adaptation

1.  Generate an assessment from approved learning objectives.
2.  Student completes it.
3.  Grade objective questions deterministically where possible.
4.  Grade descriptive/practical answers using explicit rubrics.
5.  Show feedback, correct reasoning and evidence.
6.  Update mastery estimates and misconception records.
7.  Generate the next learning plan.

## 7. Functional requirements

### FR-01 --- Accounts and profile

-   Support secure sign-up, sign-in, sign-out and account recovery.
-   Store learner preferences, goals, time zone and notification
    settings.
-   Provide account data export and deletion workflows.

### FR-02 --- Learning domains

-   Provide DDCET, AI/ML/CS and Personal Philosophy as initial domain
    templates.
-   Allow additional custom learning goals later.
-   Keep domain progress distinct.

### FR-03 --- Curriculum and syllabus

-   Support upload, discovery and manually created roadmaps.
-   Parse supported file formats.
-   Present extracted content for approval.
-   Track curriculum version, source and last verification date.
-   Allow editing, reordering, adding and removing topics.
-   Never silently replace an approved curriculum.

### FR-04 --- AI Teacher

Provide three teaching modes:

**Beginner mode** - Assume little or no prior knowledge. - Define
terminology before using it. - Use simple explanations and familiar
analogies. - Increase complexity gradually.

**Professor mode** - Give rigorous, structured explanations. - Include
technical details, mathematical foundations and limitations when
relevant. - Connect theory to applications and implementation.

**Socratic mode** - Ask purposeful questions. - Encourage the learner to
reason before revealing an answer. - Diagnose assumptions and
misconceptions. - Give hints progressively.

The learner can switch modes at any time. The teacher should retain
lesson context.

### FR-05 --- Lesson structure

A standard lesson should include, when relevant: 1. Learning objectives.
2. Prerequisite check. 3. Core explanation. 4. Worked examples or
analogies. 5. Practical application. 6. Common mistakes and
misconceptions. 7. Short understanding checks. 8. Summary. 9. Practice
task. 10. Suggested next step.

The teacher must not force every section into every short lesson. It
should adapt to the topic and learner.

### FR-06 --- Teaching modalities

-   Text is the reliable default.
-   Voice mode supports spoken interaction and spoken responses where
    provider capabilities allow.
-   Curated video resources can be attached to lessons.
-   Visual explanations may include generated diagrams, charts and
    concept maps.
-   Always provide a text alternative for important instructional
    content.
-   Show media source and avoid claiming that a video was verified if it
    was not.

### FR-07 --- Assessments

Support: - Quick checks. - Topic tests. - Unit tests. - Timed mock
examinations. - Descriptive-answer tests. - Practical/coding tasks. -
Oral/explanation practice where voice is enabled. - Weekly challenge
evaluation.

Store question source, learning objective, difficulty, answer key or
rubric, learner response, score and feedback.

### FR-08 --- Evaluation quality

-   Use deterministic grading for objective questions whenever possible.
-   Use explicit rubrics for descriptive answers.
-   Explain why an answer is correct or incorrect.
-   Accept semantically correct alternatives where appropriate.
-   Do not present uncertain AI grading as objective truth.
-   Allow the learner to flag questionable questions or grading.

### FR-09 --- Learner knowledge profile

Track: - Topics studied and dates. - Assessment attempts and results. -
Demonstrated strengths and weaknesses. - Known misconceptions. -
Confidence ratings, separately from measured performance. - Revision due
dates. - Learning goals and preferences.

Do not infer mastery from lesson completion alone.

### FR-10 --- Adaptive study planner

-   Default target: 2 hours per day.
-   Default allocation: 90 minutes learning and 30 minutes
    assessment/revision.
-   Let the learner change daily duration and allocation.
-   Generate a next-day plan using goals, available time, mastery
    evidence, deadlines and revision needs.
-   If a day is missed, reschedule work sensibly; do not erase progress
    or shame the learner.
-   Explain why a topic was prioritized.

### FR-11 --- Reminders

-   Provide daily learning reminders.
-   Let the learner choose reminder time, days and quiet hours.
-   Allow snooze, pause and disable.
-   Notifications must not reveal sensitive learning details on a lock
    screen by default.
-   Reminder delivery must not be required for core app functionality.

### FR-12 --- Spaced repetition

-   Schedule revision based on performance, confidence and elapsed time.
-   Prioritize weak or forgotten topics.
-   Allow the learner to revise immediately or reschedule.
-   Keep the scheduling algorithm explainable and configurable.

### FR-13 --- Challenge of the Week

-   Generate one meaningful weekly challenge for a selected learning
    domain.
-   Include objective, difficulty, tasks, deadline, resources and
    evaluation rubric.
-   Examples: complete a small ML project, solve a timed DDCET practice
    set, or analyze and defend a philosophical argument.
-   Track task completion and submitted evidence.
-   Evaluate the result and provide actionable feedback.
-   Increase difficulty only when performance supports it.
-   Allow the learner to skip or change a challenge.

### FR-14 --- Progress dashboard

Show: - Today's plan and progress. - Continue-learning action. -
Domain-wise progress. - Topics mastered, in progress and needing
revision. - Recent assessment results. - Upcoming revision. - Weekly
challenge status. - Learning time as a supporting metric, not the
primary success metric.

### FR-15 --- AI provider management

-   Support OpenAI and Gemini through server-side integrations.
-   Keep provider-specific code behind a common interface.
-   Support configurable model selection and task routing.
-   Provide controlled fallback for supported tasks when a provider
    fails.
-   Do not assume models from different providers behave identically.
-   Store API keys only in server-side secrets/environment
    configuration.

### FR-16 --- Usage and cost controls

-   Track token/API usage and estimated cost per provider and feature.
-   Support configurable daily/monthly limits.
-   Warn before reaching configured limits.
-   Provide graceful handling when limits are reached.
-   Avoid hidden or uncontrolled background AI calls.

### FR-17 --- Sources and citations

-   Display sources for discovered syllabus details and external
    learning resources.
-   Distinguish official sources from secondary resources.
-   Record retrieval date.
-   Do not fabricate citations, URLs, exam rules or source verification.

### FR-18 --- Synchronization

-   Sync account, curriculum, lessons, assessments and progress between
    Android and web.
-   Handle intermittent connectivity and retry safely.
-   Clearly show unsynced changes.
-   Prevent silent data loss during conflict resolution.

## 8. Success metrics

Measure product quality through: - Improvement in topic assessment
performance over time. - Retention of previously studied concepts. -
Completion of planned learning objectives. - Reduction in repeated
misconceptions. - Assessment reliability and user-reported grading
issues. - Weekly challenge completion and quality. - App crash rate, API
error rate and synchronization reliability.

Do not optimize solely for daily active use, streaks or time in app.

## 9. Acceptance criteria for the first usable release

A release is not ready until a student can: 1. Create an account and
sign in. 2. Create/select a learning domain. 3. Upload a syllabus or
create a custom roadmap. 4. Review and approve extracted curriculum. 5.
Start a text lesson in all three teaching modes. 6. Complete a topic
assessment and receive useful feedback. 7. See topic-level progress
updated from assessment evidence. 8. Receive a generated next-day study
plan. 9. Configure and disable reminders. 10. View and complete a weekly
challenge. 11. Use the Android app and responsive web app with
synchronized data. 12. Confirm that secrets are not present in the
client bundle or Git history.

## 10. Product principles

-   Accuracy over confident-sounding answers.
-   Understanding over completion metrics.
-   Official sources for exam-specific facts.
-   Student control over curriculum and reminders.
-   Explainable adaptation.
-   Privacy and security by default.
-   Build a reliable core before adding autonomous complexity.
