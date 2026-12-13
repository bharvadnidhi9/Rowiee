# ROWIEE --- UI/UX Specification

**Version:** 1.0\
**Status:** Proposed design baseline

------------------------------------------------------------------------

## 1. Design direction

**Product feel:** Modern AI Learning Studio --- focused, calm, clear and
academic without looking like a school management portal.

### Visual principles

-   Mobile-first layouts.
-   Dark navy/charcoal foundation with restrained blue and violet
    accents.
-   High-contrast readable text.
-   Clear hierarchy and generous spacing.
-   Minimal decoration; avoid excessive neon, gradients and glass
    effects.
-   Consistent cards, buttons, progress indicators and form controls.
-   Motion should communicate state, not distract.
-   Support light and dark themes if feasible; dark theme may be the
    initial default.

### Accessibility

-   Readable font sizes and line spacing.
-   Strong contrast.
-   Screen-reader labels.
-   Keyboard navigation on web.
-   Touch targets suitable for mobile.
-   Do not rely on color alone to convey correctness or progress.
-   Respect reduced-motion settings.

## 2. Navigation model

### Mobile bottom navigation

1.  Home
2.  Learn
3.  Test
4.  Progress
5.  Profile

The AI Teacher should be reachable from Home and Learn through a
prominent action.

### Web navigation

Use a left sidebar with the same five destinations. On smaller screens,
collapse it into a drawer.

## 3. Screen inventory

### 3.1 Welcome and authentication

Purpose: Let a new learner enter the product.

Elements: - ROWIEE identity and short value proposition. - Sign in. -
Create account. - Password recovery. - Terms and privacy links.

States: - Loading. - Invalid credentials. - Network unavailable. -
Account recovery confirmation.

### 3.2 Onboarding

Collect only what is needed to build the first plan: - Learning
domains. - Main goals. - Current education/background (optional and
editable). - Daily study target (default 2 hours). - Preferred reminder
time. - Teaching mode preference. - Time zone.

Allow onboarding to be resumed. Do not force the learner to complete
every optional profile field.

### 3.3 Dashboard / Home

Suggested hierarchy:

``` text
ROWIEE                                      [Profile]

Good evening
Ready to learn something today?

TODAY'S PLAN
[Progress indicator] 0 / planned tasks
[Start learning] [View plan]

CONTINUE LEARNING
AI / ML / Computer Science
Current topic: ...
[Continue lesson]

YOUR LEARNING DOMAINS
[DDCET Preparation] [AI / ML / CS] [Personal Philosophy]

CHALLENGE OF THE WEEK
Challenge title
Progress: task count / total
Deadline
[View challenge]

UP NEXT
Upcoming revision and next assessment

Bottom navigation:
Home | Learn | Test | Progress | Profile
```

Dashboard requirements: - Show actual state, not hardcoded demo
progress. - If no curriculum exists, show a clear "Add syllabus or
create roadmap" call to action. - If no study plan exists, offer to
generate one. - Avoid shaming language for missed days.

### 3.4 Learn / Domain selection

Show three domain cards: - DDCET Preparation. - AI / ML / Computer
Science. - Personal Philosophy.

Each card shows: - Goal or exam label. - Current curriculum. - Progress
based on assessed mastery. - Next recommended topic. - Action to open
the domain.

Allow custom domains later.

### 3.5 Domain overview

Show: - Domain goal. - Curriculum source and verification state. - Units
and topic tree. - Topic statuses: Not started, Learning, Needs revision,
Demonstrated. - Recommended next action. - Edit curriculum action.

Do not use "Mastered" unless there is sufficient assessment evidence.

### 3.6 Syllabus and curriculum setup

Provide three options: 1. Upload syllabus. 2. Discover syllabus. 3.
Create custom roadmap.

Upload: - Accepted file types and maximum size. - Upload progress. -
Extraction status. - Clear error messages.

Discovery: - Search field for exam/course. - Source list with
official-source labels. - Retrieval date. - Unverified/provisional
warning where applicable.

Review: - Editable unit/topic tree. - Source references. - Extraction
uncertainty markers. - Approve curriculum button. - Save as draft
option.

### 3.7 Lesson / AI Teacher

Suggested layout:

``` text
[Back]  Domain > Unit > Topic              [Mode]

TOPIC TITLE
Learning objectives

------------------------------------------------
TEACHER
Explanation content with readable headings,
examples, diagrams and source references.

[Example] [Try it] [Hint]

------------------------------------------------
Ask your teacher...
[Message input] [Send] [Voice]

[Check understanding] [Save note]
```

Teaching controls: - Beginner / Professor / Socratic mode selector. -
Explain differently. - Give another example. - Make it simpler / more
technical. - Ask me a question. - Show a visual. - Start a quick
check. - Save note.

Requirements: - Text is always available. - Long answers should be
structured and scannable. - Code blocks need copy support. -
Mathematical content should render legibly. - Sources should be visible
and openable. - Clearly distinguish teacher explanation from retrieved
source excerpts. - Streaming responses must show a recoverable error if
interrupted.

### 3.8 Voice learning

Elements: - Start/stop microphone control. - Recording state
indicator. - Permission explanation. - Transcript display/edit where
supported. - Spoken response playback controls. - Text fallback.

Do not record continuously in the background. Ask permission at the
point of use.

### 3.9 Video and visual resources

Show curated resource cards with: - Title. - Provider/channel. -
Duration if available. - Why it is relevant. - Source link. - Last
checked date where feasible.

Do not imply that ROWIEE created or verified external media when it has
not.

### 3.10 Test center

Tabs or filters: - Quick checks. - Topic tests. - Unit tests. - Mock
exams. - Practical tests. - Oral practice.

Each test card shows: - Scope. - Number of questions/tasks. -
Duration. - Difficulty. - Previous attempt if any.

### 3.11 Assessment experience

-   Clear instructions and timer where applicable.
-   Question navigation.
-   Save/resume where allowed.
-   Confirm before final submission.
-   Avoid revealing answers during a timed mock unless configured.
-   Accessible controls and readable question layout.

### 3.12 Assessment results

Show: - Score and grading method. - Correct/incorrect/unanswered
breakdown. - Topic-wise performance. - Explanations and rubric
feedback. - Misconceptions identified. - Suggested revision. - Retake
option.

For AI-graded descriptive responses, label the result as rubric-based AI
evaluation and allow feedback to be challenged.

### 3.13 Progress

Show: - Domain-wise progress. - Topic mastery map. - Assessment trend. -
Strengths and weak areas. - Revision queue. - Confidence versus
assessment evidence. - Learning history.

Avoid misleading aggregate scores. Explain how mastery is calculated.

### 3.14 Study planner

Show: - Today's 2-hour default plan. - 90-minute learning allocation. -
30-minute assessment/revision allocation. - Editable tasks and
durations. - Tomorrow's proposed plan. - Reason each task was
selected. - Reschedule controls.

### 3.15 Challenge of the Week

Show: - Challenge title and domain. - Objective. - Difficulty. -
Deadline. - Tasks/checklist. - Learning resources. - Submission
method. - Evaluation rubric. - Progress and final result.

The student must be able to skip, replace or defer a challenge.

### 3.16 Profile and settings

Sections: - Personal learning profile. - Daily study target. - Reminder
schedule and quiet hours. - Teaching preferences. - AI provider/model
settings where exposed. - Usage/cost limits. - Theme and
accessibility. - Privacy, export and account deletion. - Sign out.

Never ask the user to paste API keys into a public or client-side field.
If personal provider keys are supported, send them only through a secure
server-side credential flow and explain storage.

## 4. Key interaction states

Every screen must design for: - Loading. - Empty state. - Success. -
Validation error. - Server error. - Offline or poor connection. -
Permission denied. - Partial data. - Sync pending/conflict. - AI
provider unavailable. - Usage limit reached.

## 5. Responsive behaviour

### Android

-   Bottom navigation.
-   Single-column content.
-   Sticky primary action when useful.
-   Safe-area handling.
-   Keyboard-aware forms and chat input.
-   Android back navigation.
-   Large tap targets.

### Web

-   Sidebar navigation on desktop.
-   Responsive drawer on mobile-width browser.
-   Content width optimized for reading.
-   Two-column dashboard only when space permits.
-   Keyboard and focus support.

## 6. Design system deliverables

Before implementation is considered complete, define: - Color tokens. -
Typography scale. - Spacing scale. - Border radius and elevation. -
Button variants and states. - Input and form components. - Card
patterns. - Navigation components. - Progress and status components. -
Dialogs, toasts and error patterns. - Accessible focus and contrast
rules.

## 7. Prototype acceptance criteria

The clickable prototype must demonstrate: 1. Welcome/onboarding flow. 2.
Dashboard. 3. Domain selection. 4. Curriculum setup and review. 5.
Lesson screen with mode switching. 6. Assessment flow and result screen.
7. Progress screen. 8. Weekly challenge. 9. Study planner and reminder
settings.

Use realistic sample content but visibly label it as sample/demo data.
Do not imply that demo scores, curriculum sources or AI responses are
real.

## 8. UX quality bar

-   A new user should understand the product's purpose quickly.
-   Starting the next lesson should require minimal navigation.
-   The student should always know what to do next and why.
-   Learning content must be comfortable to read for extended sessions.
-   Assessment feedback must be actionable.
-   The interface must never make unsupported claims about mastery,
    official syllabus status or source verification.
