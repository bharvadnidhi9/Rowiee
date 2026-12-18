package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "assessment_attempts",
    foreignKeys = [
        ForeignKey(
            entity = AssessmentEntity::class,
            parentColumns = ["id"],
            childColumns = ["assessment_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("assessment_id")]
)
data class AttemptEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "assessment_id") val assessmentId: String,
    @ColumnInfo(name = "started_at") @TypeConverters(DateConverter::class) val startedAt: Date = Date(),
    @ColumnInfo(name = "completed_at") @TypeConverters(DateConverter::class) val completedAt: Date? = null,
    @ColumnInfo(name = "total_score") val totalScore: Float = 0f,
    @ColumnInfo(name = "max_score") val maxScore: Float = 0f,
    @ColumnInfo(name = "status") val status: String = "in_progress"
)
