package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.data.model.LearnerProfileEntity
import com.rowiee.app.domain.model.LearnerProfile
import android.content.Context

class LearnerProfileRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : LearnerProfileRepository {

    override suspend fun getProfile(): LearnerProfile? {
        val entity = database.learnerProfileDao().getProfile()
        return entity?.let { toDomain(it) }
    }

    override suspend fun saveProfile(profile: LearnerProfile) {
        val entity = LearnerProfileEntity(
            id = profile.id,
            displayName = profile.displayName,
            learningGoals = profile.learningGoals.joinToString(","),
            dailyStudyMinutes = profile.dailyStudyMinutes,
            preferredTheme = profile.preferredTheme,
            preferredStyle = profile.preferredStyle,
            currentLevel = profile.currentLevel,
            learningSpeed = profile.learningSpeed
        )
        database.learnerProfileDao().insert(entity)
    }

    override suspend fun updateDisplayName(name: String) {
        val entity = database.learnerProfileDao().getProfile() ?: return
        database.learnerProfileDao().insert(
            entity.copy(displayName = name)
        )
    }

    private fun toDomain(entity: LearnerProfileEntity): LearnerProfile =
        LearnerProfile(
            id = entity.id,
            displayName = entity.displayName,
            learningGoals = if (entity.learningGoals.isEmpty()) emptyList() else entity.learningGoals.split(",").toList(),
            dailyStudyMinutes = entity.dailyStudyMinutes,
            preferredTheme = entity.preferredTheme,
            preferredStyle = entity.preferredStyle,
            currentLevel = entity.currentLevel,
            learningSpeed = entity.learningSpeed
        )
}
