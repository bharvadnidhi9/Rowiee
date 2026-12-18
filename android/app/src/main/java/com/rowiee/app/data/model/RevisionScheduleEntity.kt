package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "revision_schedules",
    foreignKeys = [
        ForeignKey(
            entity = TopicEntity::class,
            parentColumns = ["id"],
            childColumns = ["topic_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("topic_id"), Index("due_at")]
)
data class RevisionScheduleEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "topic_id") val topicId: String,
    @ColumnInfo(name = "due_at") @TypeConverters(DateConverter::class) val dueAt: Date,
    @ColumnInfo(name = "interval_days") val intervalDays: Int = 1,
    @ColumnInfo(name = "stage") val stage: Int = 0,
    @ColumnInfo(name = "completed_at") @TypeConverters(DateConverter::class) val completedAt: Date? = null
)
