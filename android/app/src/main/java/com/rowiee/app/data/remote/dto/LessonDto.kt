package com.rowiee.app.data.remote.dto

data class LessonDto(
    val id: String,
    val topic_id: String,
    val title: String,
    val content: Map<String, Any>,
    val provider: String,
    val model: String
)

data class LessonRequest(
    val topic_id: String,
    val style: String = "simple",
    val message: String? = null
)

data class ChatRequest(
    val message: String,
    val topic_id: String? = null,
    val session_id: String? = null
)

data class ChatResponse(
    val session_id: String,
    val reply: String,
    val provider: String,
    val model: String
)
