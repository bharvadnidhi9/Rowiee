package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Attempt
import android.content.Context
import com.google.gson.Gson

class AttemptRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : AttemptRepository {

    override suspend fun saveAttempt(attempt: Attempt) {
        val entity = com.rowiee.app.data.model.AttemptEntity(
            id = attempt.id,
            assessmentId = attempt.assessmentId,
            totalScore = attempt.totalScore,
            maxScore = attempt.maxScore,
            status = attempt.status
        )
        database.attemptDao().insert(entity)
        val answers = attempt.answers.mapIndexed { index, a ->
            com.rowiee.app.data.model.AnswerEntity(
                id = a.id,
                attemptId = attempt.id,
                questionId = a.questionId,
                response = a.response,
                score = a.score,
                isCorrect = a.isCorrect,
                feedback = a.feedback,
                evaluationType = a.evaluationType,
                timeSeconds = 0
            )
        }
        database.answerDao().insertAll(answers)
    }

    override suspend fun getAllByAssessment(assessmentId: String): List<Attempt> {
        return database.attemptDao().getAllByAssessment(assessmentId).map { toDomain(it) }
    }

    private fun toDomain(entity: com.rowiee.app.data.model.AttemptEntity): Attempt =
        Attempt(
            id = entity.id,
            assessmentId = entity.assessmentId,
            totalScore = entity.totalScore,
            maxScore = entity.maxScore,
            status = entity.status
        )
}
