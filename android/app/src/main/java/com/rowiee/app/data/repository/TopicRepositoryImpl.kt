package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Topic
import android.content.Context

class TopicRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : TopicRepository {

    override suspend fun getAllBySubject(subjectId: String): List<Topic> {
        return database.topicDao().getAllBySubject(subjectId).map { toDomain(it) }
    }

    override suspend fun getById(id: String): Topic? {
        return database.topicDao().getById(id)?.let { toDomain(it) }
    }

    override suspend fun create(topic: Topic) {
        val entity = com.rowiee.app.data.model.TopicEntity(
            id = topic.id,
            subjectId = topic.subjectId,
            title = topic.title,
            description = topic.description,
            position = topic.position,
            status = topic.status,
            mandatory = topic.mandatory
        )
        database.topicDao().insert(entity)
    }

    override suspend fun updateStatus(id: String, status: String) {
        database.topicDao().updateStatus(id, status)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.TopicEntity): Topic =
        Topic(
            id = entity.id,
            subjectId = entity.subjectId,
            title = entity.title,
            description = entity.description,
            position = entity.position,
            status = entity.status,
            mandatory = entity.mandatory
        )
}
