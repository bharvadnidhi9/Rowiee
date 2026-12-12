"""User data export and deletion (privacy controls)."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.encoders import jsonable_encoder
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import (
    AIUsageLog,
    Answer,
    Assessment,
    AssessmentAttempt,
    Challenge,
    ChallengeEvaluation,
    ChallengeSubmission,
    ChallengeTask,
    Chapter,
    LearnerProfile,
    LearningMistake,
    LearningSession,
    Lesson,
    Question,
    RevisionSchedule,
    Subject,
    Syllabus,
    SyllabusDocument,
    Topic,
    TopicMastery,
    Unit,
    User,
    UserPreferences,
)
from app.services.auth import get_current_user

router = APIRouter(prefix="/account", tags=["account"])


@router.get("/export")
def export_data(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """Return all records belonging to the authenticated user."""
    subjects = list(db.scalars(select(Subject).where(Subject.user_id == user.id)))
    syllabuses = list(db.scalars(select(Syllabus).where(Syllabus.user_id == user.id)))
    assessments = list(db.scalars(select(Assessment).where(Assessment.user_id == user.id)))
    attempts = list(
        db.scalars(select(AssessmentAttempt).where(AssessmentAttempt.user_id == user.id))
    )
    challenges = list(db.scalars(select(Challenge).where(Challenge.user_id == user.id)))
    return jsonable_encoder(
        {
            "user": user,
            "preferences": db.scalar(
                select(UserPreferences).where(UserPreferences.user_id == user.id)
            ),
            "learner_profile": db.scalar(
                select(LearnerProfile).where(LearnerProfile.user_id == user.id)
            ),
            "subjects": subjects,
            "syllabuses": syllabuses,
            "lessons": list(db.scalars(select(Lesson).where(Lesson.user_id == user.id))),
            "sessions": list(
                db.scalars(select(LearningSession).where(LearningSession.user_id == user.id))
            ),
            "mastery": list(
                db.scalars(select(TopicMastery).where(TopicMastery.user_id == user.id))
            ),
            "assessments": assessments,
            "attempts": attempts,
            "answers": [
                answer
                for attempt in attempts
                for answer in db.scalars(select(Answer).where(Answer.attempt_id == attempt.id))
            ],
            "mistakes": list(
                db.scalars(select(LearningMistake).where(LearningMistake.user_id == user.id))
            ),
            "revisions": list(
                db.scalars(select(RevisionSchedule).where(RevisionSchedule.user_id == user.id))
            ),
            "challenges": challenges,
            "submissions": list(
                db.scalars(
                    select(ChallengeSubmission).where(ChallengeSubmission.user_id == user.id)
                )
            ),
            "ai_usage": list(
                db.scalars(select(AIUsageLog).where(AIUsageLog.user_id == user.id))
            ),
        }
    )


@router.delete("")
def delete_account(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete all user-owned data. This cannot be undone."""
    subject_ids = [row.id for row in db.scalars(select(Subject.id).where(Subject.user_id == user.id))]
    syllabus_ids = [row.id for row in db.scalars(select(Syllabus.id).where(Syllabus.user_id == user.id))]
    assessment_ids = [
        row.id for row in db.scalars(select(Assessment.id).where(Assessment.user_id == user.id))
    ]
    attempt_ids = [
        row.id
        for row in db.scalars(
            select(AssessmentAttempt.id).where(AssessmentAttempt.user_id == user.id)
        )
    ]
    challenge_ids = [
        row.id for row in db.scalars(select(Challenge.id).where(Challenge.user_id == user.id))
    ]
    submission_ids = [
        row.id
        for row in db.scalars(
            select(ChallengeSubmission.id).where(ChallengeSubmission.user_id == user.id)
        )
    ]
    unit_ids = [row.id for row in db.scalars(select(Unit.id).where(Unit.subject_id.in_(subject_ids)))] if subject_ids else []
    chapter_ids = [row.id for row in db.scalars(select(Chapter.id).where(Chapter.unit_id.in_(unit_ids)))] if unit_ids else []
    topic_ids = [row.id for row in db.scalars(select(Topic.id).where(Topic.chapter_id.in_(chapter_ids)))] if chapter_ids else []

    for model, column, ids in (
        (Answer, Answer.attempt_id, attempt_ids),
        (ChallengeEvaluation, ChallengeEvaluation.submission_id, submission_ids),
        (ChallengeTask, ChallengeTask.challenge_id, challenge_ids),
        (SyllabusDocument, SyllabusDocument.syllabus_id, syllabus_ids),
    ):
        if column is not None and ids:
            db.execute(delete(model).where(column.in_(ids)))
    if assessment_ids:
        db.execute(delete(Question).where(Question.assessment_id.in_(assessment_ids)))
    if topic_ids:
        from app.models.entities import TopicDependency

        db.execute(
            delete(TopicDependency).where(
                (TopicDependency.topic_id.in_(topic_ids))
                | (TopicDependency.prerequisite_id.in_(topic_ids))
            )
        )
    for model in (Topic, Chapter, Unit):
        ids = topic_ids if model is Topic else chapter_ids if model is Chapter else unit_ids
        if ids:
            key = Topic.id if model is Topic else Chapter.id if model is Chapter else Unit.id
            db.execute(delete(model).where(key.in_(ids)))
    for model in (
        AssessmentAttempt,
        Assessment,
        LearningSession,
        Lesson,
        TopicMastery,
        LearningMistake,
        RevisionSchedule,
        ChallengeSubmission,
        Challenge,
        Syllabus,
        Subject,
        UserPreferences,
        LearnerProfile,
        AIUsageLog,
    ):
        db.execute(delete(model).where(model.user_id == user.id))
    db.execute(delete(User).where(User.id == user.id))
    db.commit()
    return {"status": "deleted"}
