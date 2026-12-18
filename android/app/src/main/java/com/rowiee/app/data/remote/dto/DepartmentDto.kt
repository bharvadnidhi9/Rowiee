package com.rowiee.app.data.remote.dto

data class DepartmentDto(
    val id: String,
    val code: String,
    val name: String,
    val description: String
)

data class SubjectDto(
    val id: String,
    val name: String,
    val description: String,
    val department_id: String,
    val status: String
)

data class SubjectCreateRequest(
    val department_id: String,
    val name: String,
    val description: String = ""
)
