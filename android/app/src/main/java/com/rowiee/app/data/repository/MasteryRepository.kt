package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Mastery

interface MasteryRepository {
    suspend fun getMastery(topicId: String): Mastery?
    suspend fun saveMastery(mastery: Mastery)
}
