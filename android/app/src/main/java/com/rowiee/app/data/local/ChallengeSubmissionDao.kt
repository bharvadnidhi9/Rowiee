package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface ChallengeSubmissionDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(submission: ChallengeSubmissionEntity)

    @Query("SELECT * FROM challenge_submissions WHERE challenge_id = :challengeId ORDER BY submitted_at DESC LIMIT 1")
    suspend fun getLatestByChallenge(challengeId: String): ChallengeSubmissionEntity?
}
