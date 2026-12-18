package com.rowiee.app.data.repository

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.domain.model.Subject
import android.content.Context

class SubjectRepositoryImpl(
    private val database: AppDatabase,
    private val context: Context
) : SubjectRepository {

    override suspend fun getAll(): List<Subject> {
        return database.subjectDao().getAllByProfile("local-user").map { toDomain(it) }
    }

    override suspend fun getById(id: String): Subject? {
        return database.subjectDao().getById(id)?.let { toDomain(it) }
    }

    override suspend fun create(subject: Subject) {
        val entity = com.rowiee.app.data.model.SubjectEntity(
            id = subject.id,
            learnerProfileId = "local-user",
            name = subject.name,
            description = subject.description,
            departmentCode = subject.departmentCode,
            status = subject.status
        )
        database.subjectDao().insert(entity)
    }

    override suspend fun archive(id: String) {
        database.subjectDao().archive(id)
    }

    private fun toDomain(entity: com.rowiee.app.data.model.SubjectEntity): Subject =
        Subject(
            id = entity.id,
            name = entity.name,
            description = entity.description,
            departmentCode = entity.departmentCode,
            status = entity.status
        )
}
