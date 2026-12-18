package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "lessons",
    foreignKeys = [
        ForeignKey(
            entity = TopicEntity::class,
            parentColumns = ["id"],
            childColumns = ["topic_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("topic_id")]
)
data class LessonEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "topic_id") val topicId: String,
    @ColumnInfo(name = "title") val title: String,
    @ColumnInfo(name = "content_json") val contentJson: String,
    @ColumnInfo(name = "provider") val provider: String = "local-template",
    @ColumnInfo(name = "model") val model: String = "local-template-v1",
    @ColumnInfo(name = "teaching_mode") val teachingMode: String = "beginner",
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date()
)
