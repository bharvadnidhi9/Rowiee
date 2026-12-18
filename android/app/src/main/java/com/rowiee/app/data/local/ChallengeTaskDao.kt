package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface ChallengeTaskDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(tasks: List<ChallengeTaskEntity>)

    @Query("SELECT * FROM challenge_tasks WHERE challenge_id = :challengeId ORDER BY position ASC")
    suspend fun getAllByChallenge(challengeId: String): List<ChallengeTaskEntity>

    @Query("UPDATE challenge_tasks SET is_complete = :isComplete WHERE id = :id")
    suspend fun updateComplete(id: String, isComplete: Boolean)
}
