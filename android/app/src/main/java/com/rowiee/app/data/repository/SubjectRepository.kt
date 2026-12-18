package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Subject

interface SubjectRepository {
    suspend fun getAll(): List<Subject>
    suspend fun getById(id: String): Subject?
    suspend fun create(subject: Subject)
    suspend fun archive(id: String)
}
