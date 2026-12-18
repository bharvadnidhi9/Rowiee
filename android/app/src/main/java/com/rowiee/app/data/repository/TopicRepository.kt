package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Topic

interface TopicRepository {
    suspend fun getAllBySubject(subjectId: String): List<Topic>
    suspend fun getById(id: String): Topic?
    suspend fun create(topic: Topic)
    suspend fun updateStatus(id: String, status: String)
}
