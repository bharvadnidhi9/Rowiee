package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Lesson
import android.content.Context
import com.google.gson.Gson

class LessonRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : LessonRepository {

    override suspend fun getLatestByTopic(topicId: String): Lesson? {
        return database.lessonDao().getLatestByTopic(topicId)?.let { toDomain(it) }
    }

    override suspend fun saveLesson(lesson: Lesson) {
        val entity = com.rowiee.app.data.model.LessonEntity(
            id = lesson.id,
            topicId = lesson.topicId,
            title = lesson.title,
            contentJson = Gson().toJson(lesson.content),
            provider = lesson.provider,
            model = lesson.model,
            teachingMode = lesson.teachingMode
        )
        database.lessonDao().insert(entity)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.LessonEntity): Lesson =
        Lesson(
            id = entity.id,
            topicId = entity.topicId,
            title = entity.title,
            content = Gson().fromJson(entity.contentJson, Map::class.java),
            provider = entity.provider,
            model = entity.model,
            teachingMode = entity.teachingMode
        )
}
