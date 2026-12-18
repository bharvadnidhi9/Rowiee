package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface ChallengeDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(challenge: ChallengeEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(challenges: List<ChallengeEntity>)

    @Query("SELECT * FROM challenges WHERE status = 'accepted' ORDER BY created_at DESC LIMIT 1")
    suspend fun getAccepted(): ChallengeEntity?

    @Query("SELECT * FROM challenges ORDER BY created_at DESC")
    suspend fun getAll(): List<ChallengeEntity>

    @Query("UPDATE challenges SET status = :status WHERE id = :id")
    suspend fun updateStatus(id: String, status: String)
}
