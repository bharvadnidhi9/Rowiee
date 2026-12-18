package com.rowiee.app.domain.model

data class Mastery(
    val topicId: String,
    val topicTitle: String,
    val score: Float,
    val evidenceCount: Int,
    val needsRevision: Boolean
)
