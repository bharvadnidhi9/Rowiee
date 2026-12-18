package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface RevisionDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(revision: RevisionScheduleEntity)

    @Query("SELECT * FROM revision_schedules WHERE completed_at IS NULL AND due_at <= :now ORDER BY due_at ASC")
    suspend fun getDueRevisions(now: java.util.Date): List<RevisionScheduleEntity>

    @Query("SELECT * FROM revision_schedules WHERE topic_id = :topicId AND completed_at IS NULL")
    suspend fun getPendingByTopic(topicId: String): RevisionScheduleEntity?
}
