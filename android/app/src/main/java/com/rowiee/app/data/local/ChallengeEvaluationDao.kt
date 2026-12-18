package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface ChallengeEvaluationDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(evaluation: ChallengeEvaluationEntity)

    @Query("SELECT * FROM challenge_evaluations WHERE submission_id = :submissionId ORDER BY id DESC LIMIT 1")
    suspend fun getBySubmission(submissionId: String): ChallengeEvaluationEntity?
}
