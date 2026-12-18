package com.rowiee.app.domain.model

data class Attempt(
    val id: String,
    val assessmentId: String,
    val totalScore: Float,
    val maxScore: Float,
    val status: String,
    val answers: List<Answer> = emptyList()
)

data class Answer(
    val id: String,
    val attemptId: String,
    val questionId: String,
    val response: String,
    val score: Float,
    val isCorrect: Boolean,
    val feedback: String,
    val evaluationType: String
)
