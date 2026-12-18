package com.rowiee.app.domain.model

data class Assessment(
    val id: String,
    val topicId: String?,
    val title: String,
    val level: String,
    val timeLimitMinutes: Int,
    val questions: List<Question> = emptyList()
)

data class Question(
    val id: String,
    val assessmentId: String,
    val topicId: String?,
    val prompt: String,
    val questionType: String,
    val options: List<String>,
    val correctAnswer: String,
    val rubric: String,
    val explanation: String,
    val position: Int
)
