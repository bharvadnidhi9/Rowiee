package com.rowiee.app.domain.usecase

import com.rowiee.app.data.repository.LearnerProfileRepository
import com.rowiee.app.domain.model.LearnerProfile
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

class GetLearnerProfile(private val repository: LearnerProfileRepository) {
    operator fun invoke(): Flow<LearnerProfile?> = flow {
        emit(repository.getProfile())
    }
}
