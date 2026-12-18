package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import java.util.Date

@Entity(
    tableName = "assessments",
    foreignKeys = [
        ForeignKey(
            entity = TopicEntity::class,
            parentColumns = ["id"],
            childColumns = ["topic_id"],
            onDelete = ForeignKey.SET_NULL
        )
    ],
    indices = [Index("topic_id")]
)
data class AssessmentEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "topic_id") val topicId: String? = null,
    @ColumnInfo(name = "title") val title: String,
    @ColumnInfo(name = "level") val level: String = "concept",
    @ColumnInfo(name = "time_limit_minutes") val timeLimitMinutes: Int = 10,
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date()
)
