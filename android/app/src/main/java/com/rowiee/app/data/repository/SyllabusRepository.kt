package com.rowiee.app.data.repository

interface SyllabusRepository {
    suspend fun getAllBySubject(subjectId: String): List<String>
    suspend fun create(subjectId: String, title: String, sourceType: String)
    suspend fun approve(id: String)
}
