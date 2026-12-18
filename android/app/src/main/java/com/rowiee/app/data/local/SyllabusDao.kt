package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface SyllabusDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(syllabus: SyllabusEntity)

    @Query("SELECT * FROM syllabuses WHERE subject_id = :subjectId ORDER BY created_at DESC")
    suspend fun getAllBySubject(subjectId: String): List<SyllabusEntity>

    @Query("SELECT * FROM syllabuses WHERE id = :id")
    suspend fun getById(id: String): SyllabusEntity?

    @Query("UPDATE syllabuses SET status = 'approved' WHERE id = :id")
    suspend fun approve(id: String)
}
