package com.rowiee.app.data.remote.dto

data class AssessmentDto(
    val id: String,
    val title: String,
    val level: String,
    val time_limit_minutes: Int,
    val questions: List<QuestionDto>
)

data class QuestionDto(
    val id: String,
    val prompt: String,
    val question_type: String,
    val options: List<String>
)

data class AssessmentGenerateRequest(
    val topic_id: String? = null,
    val subject_id: String? = null,
    val level: String = "concept",
    val count: Int = 5,
    val time_limit_minutes: Int = 10
)

data class AnswerSubmit(
    val question_id: String,
    val response: String,
    val time_seconds: Int = 0
)

data class AttemptSubmitRequest(
    val answers: List<AnswerSubmit>
)

data class AnswerFeedbackDto(
    val question_id: String,
    val score: Float,
    val is_correct: Boolean,
    val feedback: String,
    val evaluation_type: String
)

data class AttemptDto(
    val id: String,
    val assessment_id: String,
    val total_score: Float,
    val max_score: Float,
    val status: String,
    val feedback: List<AnswerFeedbackDto>,
    val weak_topics: List<String>
)
