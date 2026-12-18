package com.rowiee.app.domain.model

data class Lesson(
    val id: String,
    val topicId: String,
    val title: String,
    val content: Map<String, Any>,
    val provider: String,
    val model: String,
    val teachingMode: String
)
