package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Challenge
import android.content.Context
import com.google.gson.Gson

class ChallengeRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : ChallengeRepository {

    override suspend fun getAccepted(): Challenge? {
        return database.challengeDao().getAccepted()?.let { toDomain(it) }
    }

    override suspend fun getAll(): List<Challenge> {
        return database.challengeDao().getAll().map { toDomain(it) }
    }

    override suspend fun create(challenge: Challenge) {
        val entity = com.rowiee.app.data.model.ChallengeEntity(
            id = challenge.id,
            title = challenge.title,
            description = challenge.description,
            difficulty = challenge.difficulty,
            objectivesJson = Gson().toJson(challenge.objectives),
            estimatedMinutes = challenge.estimatedMinutes,
            deadline = challenge.deadline,
            status = challenge.status
        )
        database.challengeDao().insert(entity)
        val tasks = challenge.tasks.mapIndexed { index, t ->
            com.rowiee.app.data.model.ChallengeTaskEntity(
                id = t.id,
                challengeId = challenge.id,
                title = t.title,
                description = t.description,
                position = t.position,
                isComplete = t.isComplete
            )
        }
        database.challengeTaskDao().insertAll(tasks)
    }

    override suspend fun updateStatus(id: String, status: String) {
        database.challengeDao().updateStatus(id, status)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.ChallengeEntity): Challenge =
        Challenge(
            id = entity.id,
            title = entity.title,
            description = entity.description,
            difficulty = entity.difficulty,
            objectives = Gson().fromJson(entity.objectivesJson, List::class.java) ?: emptyList(),
            estimatedMinutes = entity.estimatedMinutes,
            deadline = entity.deadline,
            status = entity.status
        )
}
