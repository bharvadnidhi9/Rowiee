package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface LearnerProfileDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(profile: LearnerProfileEntity)

    @Query("SELECT * FROM learner_profile LIMIT 1")
    suspend fun getProfile(): LearnerProfileEntity?

    @Query("UPDATE learner_profile SET updated_at = :updatedAt WHERE id = :id")
    suspend fun updateTimestamp(id: String, updatedAt: java.util.Date)
}
