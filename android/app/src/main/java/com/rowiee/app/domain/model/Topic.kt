package com.rowiee.app.domain.model

data class Topic(
    val id: String,
    val subjectId: String,
    val title: String,
    val description: String,
    val position: Int,
    val status: String,
    val mandatory: Boolean
)
