package com.rowiee.app.data.remote.dto

data class DashboardDto(
    val greeting: String,
    val plan: List<PlanItemDto>,
    val subject_progress: List<SubjectProgressDto>,
    val mastery: List<MasteryDto>,
    val pending_assessments: Int,
    val revisions: List<RevisionDto>,
    val challenge: ChallengeSummaryDto?
)

data class PlanItemDto(
    val topic_id: String,
    val title: String,
    val action: String,
    val reason: String
)

data class SubjectProgressDto(
    val subject_id: String,
    val name: String,
    val mastered_topics: Int,
    val total_topics: Int
)

data class MasteryDto(
    val topic_id: String,
    val title: String,
    val score: Float,
    val evidence_count: Int,
    val needs_revision: Boolean
)

data class RevisionDto(
    val topic_id: String,
    val due_at: String,
    val stage: Int
)

data class ChallengeSummaryDto(
    val id: String,
    val title: String,
    val deadline: String,
    val status: String
)
