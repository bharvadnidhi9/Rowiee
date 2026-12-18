package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.LearnerProfile

interface LearnerProfileRepository {
    suspend fun getProfile(): LearnerProfile?
    suspend fun saveProfile(profile: LearnerProfile)
    suspend fun updateDisplayName(name: String)
}
