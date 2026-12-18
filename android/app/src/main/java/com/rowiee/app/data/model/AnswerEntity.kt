package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index

@Entity(
    tableName = "answers",
    foreignKeys = [
        ForeignKey(
            entity = AttemptEntity::class,
            parentColumns = ["id"],
            childColumns = ["attempt_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("attempt_id")]
)
data class AnswerEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "attempt_id") val attemptId: String,
    @ColumnInfo(name = "question_id") val questionId: String,
    @ColumnInfo(name = "response") val response: String,
    @ColumnInfo(name = "score") val score: Float = 0f,
    @ColumnInfo(name = "is_correct") val isCorrect: Boolean = false,
    @ColumnInfo(name = "feedback") val feedback: String = "",
    @ColumnInfo(name = "evaluation_type") val evaluationType: String = "deterministic",
    @ColumnInfo(name = "time_seconds") val timeSeconds: Int = 0
)
