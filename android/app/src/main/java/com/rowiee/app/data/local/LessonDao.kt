package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import java.util.List

@Dao
interface LessonDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(lesson: LessonEntity)

    @Query("SELECT * FROM lessons WHERE topic_id = :topicId ORDER BY created_at DESC LIMIT 1")
    suspend fun getLatestByTopic(topicId: String): LessonEntity?

    @Query("SELECT * FROM lessons WHERE topic_id = :topicId ORDER BY created_at DESC")
    suspend fun getAllByTopic(topicId: String): List<LessonEntity>
}
