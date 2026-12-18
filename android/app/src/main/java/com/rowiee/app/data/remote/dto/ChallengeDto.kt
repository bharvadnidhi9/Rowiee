package com.rowiee.app.data.remote.dto

data class ChallengeDto(
    val id: String,
    val title: String,
    val description: String,
    val difficulty: String,
    val objectives: List<String>,
    val estimated_minutes: Int,
    val deadline: String,
    val status: String,
    val tasks: List<ChallengeTaskDto>
)

data class ChallengeTaskDto(
    val id: String,
    val title: String,
    val description: String,
    val position: Int,
    val is_complete: Boolean
)

data class ChallengeSubmitRequest(
    val content: String
)

data class ChallengeEvaluationDto(
    val score: Float,
    val max_score: Float,
    val feedback: String,
    val evaluation_type: String
)
