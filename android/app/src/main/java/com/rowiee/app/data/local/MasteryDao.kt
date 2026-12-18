package com.rowiee.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface MasteryDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(mastery: MasteryEntity)

    @Query("SELECT * FROM topic_mastery WHERE topic_id = :topicId")
    suspend fun getByTopic(topicId: String): MasteryEntity?
}
