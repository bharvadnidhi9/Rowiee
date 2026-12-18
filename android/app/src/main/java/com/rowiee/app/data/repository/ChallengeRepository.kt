package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Challenge

interface ChallengeRepository {
    suspend fun getAccepted(): Challenge?
    suspend fun getAll(): List<Challenge>
    suspend fun create(challenge: Challenge)
    suspend fun updateStatus(id: String, status: String)
}
