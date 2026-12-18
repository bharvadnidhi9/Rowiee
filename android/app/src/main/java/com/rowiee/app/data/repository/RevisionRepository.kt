package com.rowiee.app.data.repository

import com.rowiee.app.domain.model.Revision

interface RevisionRepository {
    suspend fun getDueRevisions(): List<Revision>
    suspend fun saveRevision(revision: Revision)
}
