package com.rowiee.app.domain.model

data class LearnerProfile(
    val id: String,
    val displayName: String,
    val learningGoals: List<String>,
    val dailyStudyMinutes: Int,
    val preferredTheme: String,
    val preferredStyle: String,
    val currentLevel: String,
    val learningSpeed: String
)
