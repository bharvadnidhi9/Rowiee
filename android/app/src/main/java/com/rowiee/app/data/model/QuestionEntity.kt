package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "questions",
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
data class QuestionEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "assessment_id") val assessmentId: String,
    @ColumnInfo(name = "topic_id") val topicId: String? = null,
    @ColumnInfo(name = "prompt") val prompt: String,
    @ColumnInfo(name = "question_type") val questionType: String = "mcq",
    @ColumnInfo(name = "options_json") val optionsJson: String = "[]",
    @ColumnInfo(name = "correct_answer") val correctAnswer: String = "",
    @ColumnInfo(name = "rubric") val rubric: String = "",
    @ColumnInfo(name = "explanation") val explanation: String = "",
    @ColumnInfo(name = "position") val position: Int = 0
)
