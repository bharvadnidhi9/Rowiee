package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Lesson

interface LessonRepository {
    suspend fun getLatestByTopic(topicId: String): Lesson?
    suspend fun saveLesson(lesson: Lesson)
}
