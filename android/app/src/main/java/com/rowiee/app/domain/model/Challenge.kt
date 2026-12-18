package com.rowiee.app.domain.model

import java.util.Date

data class Challenge(
    val id: String,
    val title: String,
    val description: String,
    val difficulty: String,
    val objectives: List<String>,
    val estimatedMinutes: Int,
    val deadline: Date,
    val status: String,
    val tasks: List<ChallengeTask> = emptyList()
)

data class ChallengeTask(
    val id: String,
    val challengeId: String,
    val title: String,
    val description: String,
    val position: Int,
    val isComplete: Boolean
)

data class ChallengeSubmission(
    val id: String,
    val challengeId: String,
    val content: String,
    val submittedAt: Date
)

data class ChallengeEvaluation(
    val score: Float,
    val maxScore: Float,
    val feedback: String,
    val evaluationType: String
)
