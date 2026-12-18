package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "topic_mastery",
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
data class MasteryEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "topic_id") val topicId: String,
    @ColumnInfo(name = "recall_score") val recallScore: Float = 0f,
    @ColumnInfo(name = "conceptual_score") val conceptualScore: Float = 0f,
    @ColumnInfo(name = "application_score") val applicationScore: Float = 0f,
    @ColumnInfo(name = "evidence_json") val evidenceJson: String = "[]",
    @ColumnInfo(name = "last_reviewed_at") @TypeConverters(DateConverter::class) val lastReviewedAt: Date? = null,
    @ColumnInfo(name = "updated_at") @TypeConverters(DateConverter::class) val updatedAt: Date = Date()
)
