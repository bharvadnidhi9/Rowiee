package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Attempt

interface AttemptRepository {
    suspend fun saveAttempt(attempt: Attempt)
    suspend fun getAllByAssessment(assessmentId: String): List<Attempt>
}
