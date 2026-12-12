# Learning methodology

## Teaching cycle

Prerequisites → existing knowledge → introduction → fundamentals → technical detail → examples → applications → visual aid where useful → comprehension questions → misunderstanding detection → alternative explanation → exercises → topic assessment → saved outcome.

The learner may interrupt at any point: `POST /learning/chat` accepts a question with an optional topic and session, and the response is appended to the saved transcript.

## Explanation difficulty

`LessonRequest.style` carries the requested depth (`simple` by default). The provider receives it as part of the structured context. A strict four-level scale (beginner/intermediate/advanced/expert) is a planned refinement, not yet enforced by validation.

## Mastery

Mastery is never equated with lesson completion. `TopicMastery` stores recall, conceptual and application scores plus an evidence list. The displayed score is the documented mean of those three components. Assessments append evidence; weak topics come from recorded mistakes and low scores.

## Revision

Spaced repetition intervals are 1, 3, 7, 14 and 30 days. Success advances the stage; failure resets it. Due revisions feed the dashboard's daily plan.

## Evaluation

Objective items are checked deterministically. Open answers use a rubric-based evaluation explicitly labelled `estimated`. Feedback explains correctness and is stored with every answer.
