package com.rowiee.app.data.remote.dto

data class AuthResponse(
    val access_token: String,
    val token_type: String = "bearer"
)

data class RegisterRequest(
    val email: String,
    val password: String,
    val display_name: String,
    val learning_goals: List<String> = emptyList(),
    val preferred_style: String = "text",
    val daily_minutes: Int = 30
)

data class LoginRequest(
    val email: String,
    val password: String
)
