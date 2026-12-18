package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface AnswerDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(answers: List<AnswerEntity>)

    @Query("SELECT * FROM answers WHERE attempt_id = :attemptId")
    suspend fun getAllByAttempt(attemptId: String): List<AnswerEntity>
}
