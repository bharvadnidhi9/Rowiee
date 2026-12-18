package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import android.content.Context

class SyllabusRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : SyllabusRepository {

    override suspend fun getAllBySubject(subjectId: String): List<String> {
        return database.syllabusDao().getAllBySubject(subjectId).map { it.id }
    }

    override suspend fun create(subjectId: String, title: String, sourceType: String) {
        val entity = com.rowiee.app.data.model.SyllabusEntity(
            id = java.util.UUID.randomUUID().toString(),
            subjectId = subjectId,
            title = title,
            sourceType = sourceType,
            status = "draft"
        )
        database.syllabusDao().insert(entity)
    }

    override suspend fun approve(id: String) {
        database.syllabusDao().approve(id)
    }
}
