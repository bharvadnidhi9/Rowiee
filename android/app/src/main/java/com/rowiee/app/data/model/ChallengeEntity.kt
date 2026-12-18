package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ColumnInfo
import androidx.room.TypeConverters
import java.util.Date

@Entity(tableName = "challenges")
data class ChallengeEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "title") val title: String,
    @ColumnInfo(name = "description") val description: String = "",
    @ColumnInfo(name = "difficulty") val difficulty: String = "medium",
    @ColumnInfo(name = "objectives_json") val objectivesJson: String = "[]",
    @ColumnInfo(name = "estimated_minutes") val estimatedMinutes: Int = 60,
    @ColumnInfo(name = "deadline") @TypeConverters(DateConverter::class) val deadline: Date,
    @ColumnInfo(name = "status") val status: String = "proposed",
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date()
)
