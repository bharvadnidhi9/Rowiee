package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Assessment

interface AssessmentRepository {
    suspend fun getAllByTopic(topicId: String): List<Assessment>
    suspend fun getById(id: String): Assessment?
    suspend fun create(assessment: Assessment)
}
