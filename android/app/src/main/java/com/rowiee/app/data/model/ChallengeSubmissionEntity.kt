package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "challenge_submissions",
    foreignKeys = [
        ForeignKey(
            entity = ChallengeEntity::class,
            parentColumns = ["id"],
            childColumns = ["challenge_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("challenge_id")]
)
data class ChallengeSubmissionEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "challenge_id") val challengeId: String,
    @ColumnInfo(name = "content") val content: String,
    @ColumnInfo(name = "submitted_at") @TypeConverters(DateConverter::class) val submittedAt: Date = Date()
)
