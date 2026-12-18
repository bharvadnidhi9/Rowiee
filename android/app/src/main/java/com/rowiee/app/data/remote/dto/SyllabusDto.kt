package com.rowiee.app.data.remote.dto

data class SyllabusDto(
    val id: String,
    val subject_id: String,
    val title: String,
    val source_type: String,
    val status: String
)

data class SyllabusCreateRequest(
    val subject_id: String,
    val title: String,
    val source_type: String,
    val text: String = ""
)

data class CurriculumGenerateRequest(
    val subject_id: String,
    val request: String
)

data class TopicOut(
    val id: String,
    val title: String,
    val description: String,
    val position: Int,
    val mandatory: Boolean,
    val status: String
)

data class ChapterOut(
    val id: String,
    val title: String,
    val position: Int,
    val mandatory: Boolean,
    val topics: List<TopicOut>
)

data class UnitOut(
    val id: String,
    val title: String,
    val position: Int,
    val mandatory: Boolean,
    val chapters: List<ChapterOut>
)

data class RoadmapDto(
    val syllabus_id: String,
    val status: String,
    val units: List<UnitOut>,
    val coverage: Map<String, Any>
)
