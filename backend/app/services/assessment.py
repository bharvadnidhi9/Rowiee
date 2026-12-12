"""Question generation, deterministic/estimated grading and mastery updates."""

from __future__ import annotations

import re
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.schemas import EvaluationSpec, QuestionSet
from app.ai.service import AIServiceError, generate_structured
from app.models.entities import (
    Answer,
    Assessment,
    AssessmentAttempt,
    LearningMistake,
    Question,
    User,
)
from app.services.learning import mastery_for, schedule_revision
from app.services.ownership import all_user_topics, owned_topic


def _normalise(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def generate_assessment(
    db: Session,
    user: User,
    topic_id: str | None,
    subject_id: str | None,
    level: str,
    count: int,
    time_limit: int,
) -> Assessment:
    topics = []
    if topic_id:
        topics = [owned_topic(db, user, topic_id)]
    elif subject_id:
        from app.models.entities import Chapter, Subject, Topic, Unit

        subject = db.get(Subject, subject_id)
        if subject is None or subject.user_id != user.id:
            raise HTTPException(status_code=404, detail="Subject not found")
        topics = list(
            db.scalars(
                select(Topic)
                .join(Chapter, Topic.chapter_id == Chapter.id)
                .join(Unit, Chapter.unit_id == Unit.id)
                .where(Unit.subject_id == subject_id)
            )
        )
    else:
        topics = all_user_topics(db, user)
    if not topics:
        raise HTTPException(status_code=400, detail="No topics available for assessment")

    try:
        spec, _result = generate_structured(
            db,
            "questions",
            QuestionSet,
            {
                "topics": [topic.title for topic in topics[:10]],
                "level": level,
                "count": count,
            },
            user.id,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    if not spec.questions:
        raise HTTPException(status_code=502, detail="No questions were generated")

    assessment = Assessment(
        user_id=user.id,
        topic_id=topic_id,
        title=f"{level.title()} assessment",
        level=level,
        time_limit_minutes=time_limit,
    )
    db.add(assessment)
    db.flush()
    for index, question in enumerate(spec.questions):
        db.add(
            Question(
                assessment_id=assessment.id,
                topic_id=topic_id or (topics[index % len(topics)].id if topics else None),
                prompt=question.prompt,
                question_type=question.question_type,
                options=question.options,
                correct_answer=question.correct_answer,
                rubric=question.rubric,
                explanation=question.explanation,
            )
        )
    db.commit()
    db.refresh(assessment)
    return assessment


def _grade(db: Session, user: User, question: Question, response: str):
    if question.question_type == "mcq":
        normalized_options = [_normalise(option) for option in question.options]
        answer = _normalise(response)
        correct = answer == _normalise(question.correct_answer)
        if not correct and answer.isdigit() and 0 <= int(answer) < len(normalized_options):
            correct = normalized_options[int(answer)] == _normalise(question.correct_answer)
        return (
            float(correct),
            correct,
            question.explanation or ("Correct." if correct else "Review this concept."),
            "deterministic",
        )

    try:
        evaluation, _result = generate_structured(
            db,
            "evaluation",
            EvaluationSpec,
            {
                "prompt": question.prompt,
                "rubric": question.rubric,
                "response": response,
            },
            user.id,
        )
        return (
            round(evaluation.score / 100, 2),
            evaluation.score >= 70,
            f"Estimated evaluation: {evaluation.feedback}",
            "estimated",
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


def submit_attempt(
    db: Session,
    user: User,
    assessment_id: str,
    submissions: list[tuple[str, str, int]],
) -> tuple[AssessmentAttempt, list[dict], list[str]]:
    assessment = db.get(Assessment, assessment_id)
    if assessment is None or assessment.user_id != user.id:
        raise HTTPException(status_code=404, detail="Assessment not found")

    attempt = AssessmentAttempt(
        assessment_id=assessment_id, user_id=user.id, status="in_progress"
    )
    db.add(attempt)
    db.flush()

    feedback: list[dict] = []
    weak_topics: set[str] = set()
    total = 0.0
    by_question = {question.id: question for question in db.scalars(
        select(Question).where(Question.assessment_id == assessment_id)
    )}
    for question_id, response, seconds in submissions:
        question = by_question.get(question_id)
        if question is None:
            raise HTTPException(status_code=400, detail=f"Unknown question {question_id}")
        score, correct, message, evaluation_type = _grade(db, user, question, response)
        total += score
        db.add(
            Answer(
                attempt_id=attempt.id,
                question_id=question_id,
                response=response,
                score=score,
                is_correct=correct,
                feedback=message,
                time_seconds=seconds,
                evaluation_type=evaluation_type,
            )
        )
        feedback.append(
            {
                "question_id": question_id,
                "score": score,
                "is_correct": correct,
                "feedback": message,
                "evaluation_type": evaluation_type,
            }
        )
        if question.topic_id:
            mastery = mastery_for(db, user, question.topic_id)
            mastery.evidence = [
                *mastery.evidence,
                {
                    "attempt_id": attempt.id,
                    "score": score,
                    "type": question.question_type,
                    "at": datetime.now(timezone.utc).isoformat(),
                },
            ]
            weight = 0.3
            mastery.recall_score = round(mastery.recall_score * (1 - weight) + score * 100 * weight, 2)
            if question.question_type == "mcq":
                mastery.conceptual_score = round(
                    mastery.conceptual_score * (1 - weight) + score * 100 * weight, 2
                )
            else:
                mastery.application_score = round(
                    mastery.application_score * (1 - weight) + score * 100 * weight, 2
                )
            mastery.last_reviewed_at = datetime.now(timezone.utc)
            if not correct:
                weak_topics.add(question.topic_id)
                db.add(
                    LearningMistake(
                        user_id=user.id,
                        topic_id=question.topic_id,
                        attempt_id=attempt.id,
                        description=f"Incorrect answer: {response[:200]}",
                    )
                )

    max_score = float(len(submissions))
    attempt.total_score = round(total, 2)
    attempt.max_score = max_score
    attempt.completed_at = datetime.now(timezone.utc)
    attempt.status = "completed"
    successful = max_score > 0 and total / max_score >= 0.6
    for topic_id in {question.topic_id for question in by_question.values()} | weak_topics:
        if topic_id:
            schedule_revision(db, user, topic_id, successful and topic_id not in weak_topics)
    db.commit()
    db.refresh(attempt)
    return attempt, feedback, sorted(weak_topics)


def weak_topics(db: Session, user: User) -> list[dict]:
    from app.models.entities import Topic, TopicMastery

    mistakes: dict[str, int] = {}
    titles: dict[str, str] = {}
    rows = db.execute(
        select(LearningMistake, Topic)
        .join(Topic, LearningMistake.topic_id == Topic.id)
        .where(LearningMistake.user_id == user.id)
    )
    for _mistake, topic in rows:
        mistakes[topic.id] = mistakes.get(topic.id, 0) + 1
        titles[topic.id] = topic.title

    scores: dict[str, float] = {}
    for mastery in db.scalars(select(TopicMastery).where(TopicMastery.user_id == user.id)):
        scores[mastery.topic_id] = round(
            (mastery.recall_score + mastery.conceptual_score + mastery.application_score) / 3,
            2,
        )
        if scores[mastery.topic_id] < 60 and mastery.topic_id not in mistakes:
            topic = db.get(Topic, mastery.topic_id)
            if topic:
                mistakes[topic.id] = 0
                titles[topic.id] = topic.title

    return [
        {
            "topic_id": topic_id,
            "title": titles[topic_id],
            "score": scores.get(topic_id, 0.0),
            "mistake_count": count,
        }
        for topic_id, count in sorted(mistakes.items(), key=lambda item: -item[1])
    ]
