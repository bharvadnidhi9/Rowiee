package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Assessment
import android.content.Context
import com.google.gson.Gson

class AssessmentRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : AssessmentRepository {

    override suspend fun getAllByTopic(topicId: String): List<Assessment> {
        return database.assessmentDao().getAllByTopic(topicId).map { toDomain(it) }
    }

    override suspend fun getById(id: String): Assessment? {
        return database.assessmentDao().getById(id)?.let { toDomain(it) }
    }

    override suspend fun create(assessment: Assessment) {
        val entity = com.rowiee.app.data.model.AssessmentEntity(
            id = assessment.id,
            topicId = assessment.topicId,
            title = assessment.title,
            level = assessment.level,
            timeLimitMinutes = assessment.timeLimitMinutes
        )
        database.assessmentDao().insert(entity)
        val questions = assessment.questions.mapIndexed { index, q ->
            com.rowiee.app.data.model.QuestionEntity(
                id = q.id,
                assessmentId = assessment.id,
                topicId = q.topicId,
                prompt = q.prompt,
                questionType = q.questionType,
                optionsJson = Gson().toJson(q.options),
                correctAnswer = q.correctAnswer,
                rubric = q.rubric,
                explanation = q.explanation,
                position = q.position
            )
        }
        database.questionDao().insertAll(questions)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.AssessmentEntity): Assessment =
        Assessment(
            id = entity.id,
            topicId = entity.topicId,
            title = entity.title,
            level = entity.level,
            timeLimitMinutes = entity.timeLimitMinutes
        )
}
