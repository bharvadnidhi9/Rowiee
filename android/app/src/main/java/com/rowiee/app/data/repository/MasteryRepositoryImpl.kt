package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Mastery
import android.content.Context

class MasteryRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : MasteryRepository {

    override suspend fun getMastery(topicId: String): Mastery? {
        return database.masteryDao().getByTopic(topicId)?.let { toDomain(it) }
    }

    override suspend fun saveMastery(mastery: Mastery) {
        val entity = com.rowiee.app.data.model.MasteryEntity(
            id = java.util.UUID.randomUUID().toString(),
            topicId = mastery.topicId,
            recallScore = mastery.score,
            conceptualScore = mastery.score,
            applicationScore = mastery.score,
            evidenceJson = "[]"
        )
        database.masteryDao().insert(entity)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.MasteryEntity): Mastery =
        Mastery(
            topicId = entity.topicId,
            topicTitle = "",
            score = (entity.recallScore + entity.conceptualScore + entity.applicationScore) / 3,
            evidenceCount = 0,
            needsRevision = false
        )
}
