package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index

@Entity(
    tableName = "challenge_evaluations",
    foreignKeys = [
        ForeignKey(
            entity = ChallengeSubmissionEntity::class,
            parentColumns = ["id"],
            childColumns = ["submission_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("submission_id")]
)
data class ChallengeEvaluationEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "submission_id") val submissionId: String,
    @ColumnInfo(name = "score") val score: Float = 0f,
    @ColumnInfo(name = "max_score") val maxScore: Float = 100f,
    @ColumnInfo(name = "feedback") val feedback: String = "",
    @ColumnInfo(name = "evaluation_type") val evaluationType: String = "estimated"
)
