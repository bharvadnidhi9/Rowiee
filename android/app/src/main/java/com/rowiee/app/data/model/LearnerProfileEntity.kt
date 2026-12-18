package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ColumnInfo
import androidx.room.TypeConverters
import java.util.Date

@Entity(tableName = "learner_profile")
data class LearnerProfileEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "display_name") val displayName: String = "Learner",
    @ColumnInfo(name = "learning_goals") val learningGoals: String = "",
    @ColumnInfo(name = "daily_study_minutes") val dailyStudyMinutes: Int = 120,
    @ColumnInfo(name = "preferred_theme") val preferredTheme: String = "dark",
    @ColumnInfo(name = "preferred_style") val preferredStyle: String = "text",
    @ColumnInfo(name = "current_level") val currentLevel: String = "beginner",
    @ColumnInfo(name = "learning_speed") val learningSpeed: String = "normal",
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date(),
    @ColumnInfo(name = "updated_at") @TypeConverters(DateConverter::class) val updatedAt: Date = Date()
)
