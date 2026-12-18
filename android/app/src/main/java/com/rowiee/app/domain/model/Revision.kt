package com.rowiee.app.domain.model

import java.util.Date

data class Revision(
    val id: String,
    val topicId: String,
    val dueAt: Date,
    val intervalDays: Int,
    val stage: Int,
    val completedAt: Date?
)
