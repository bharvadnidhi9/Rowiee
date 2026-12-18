package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Revision
import android.content.Context
import java.util.Date

class RevisionRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : RevisionRepository {

    override suspend fun getDueRevisions(): List<Revision> {
        return database.revisionDao().getDueRevisions(Date()).map { toDomain(it) }
    }

    override suspend fun saveRevision(revision: Revision) {
        val entity = com.rowiee.app.data.model.RevisionScheduleEntity(
            id = revision.id,
            topicId = revision.topicId,
            dueAt = revision.dueAt,
            intervalDays = revision.intervalDays,
            stage = revision.stage,
            completedAt = revision.completedAt
        )
        database.revisionDao().insert(entity)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.RevisionScheduleEntity): Revision =
        Revision(
            id = entity.id,
            topicId = entity.topicId,
            dueAt = entity.dueAt,
            intervalDays = entity.intervalDays,
            stage = entity.stage,
            completedAt = entity.completedAt
        )
}
