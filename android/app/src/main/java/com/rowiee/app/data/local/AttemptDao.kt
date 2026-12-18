package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface AttemptDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(attempt: AttemptEntity)

    @Query("SELECT * FROM assessment_attempts WHERE assessment_id = :assessmentId ORDER BY started_at DESC")
    suspend fun getAllByAssessment(assessmentId: String): List<AttemptEntity>

    @Query("SELECT * FROM assessment_attempts WHERE id = :id")
    suspend fun getById(id: String): AttemptEntity?
}
