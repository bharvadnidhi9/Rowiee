package com.rowiee.app.data.remote

import com.rowiee.app.data.remote.dto.*
import retrofit2.Call
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

interface ApiService {
    @GET("health")
    fun getHealth(): Call<HealthResponse>

    @POST("auth/register")
    fun register(@Body request: RegisterRequest): Call<AuthResponse>

    @POST("auth/login")
    fun login(@Body request: LoginRequest): Call<AuthResponse>

    @GET("subjects/departments")
    fun getDepartments(): Call<List<DepartmentDto>>

    @GET("subjects")
    fun getSubjects(): Call<List<SubjectDto>>

    @POST("subjects")
    fun createSubject(@Body request: SubjectCreateRequest): Call<SubjectDto>

    @GET("curriculum/syllabuses")
    fun getSyllabuses(@Query("subject_id") subjectId: String? = null): Call<List<SyllabusDto>>

    @POST("curriculum/syllabus")
    fun createSyllabus(@Body request: SyllabusCreateRequest): Call<SyllabusDto>

    @POST("curriculum/generate")
    fun generateCurriculum(@Body request: CurriculumGenerateRequest): Call<SyllabusDto>

    @GET("curriculum/{syllabusId}/roadmap")
    fun getRoadmap(@Path("syllabusId") syllabusId: String): Call<RoadmapDto>

    @POST("curriculum/{syllabusId}/approve")
    fun approveRoadmap(@Path("syllabusId") syllabusId: String): Call<SyllabusDto>

    @POST("learning/lessons")
    fun generateLesson(@Body request: LessonRequest): Call<LessonDto>

    @POST("learning/chat")
    fun chat(@Body request: ChatRequest): Call<ChatResponse>

    @POST("assessments/generate")
    fun generateAssessment(@Body request: AssessmentGenerateRequest): Call<AssessmentDto>

    @POST("assessments/{assessmentId}/attempts")
    fun submitAttempt(@Path("assessmentId") assessmentId: String, @Body request: AttemptSubmitRequest): Call<AttemptDto>

    @GET("analytics/dashboard")
    fun getDashboard(): Call<DashboardDto>

    @POST("challenges/generate")
    fun generateChallenge(): Call<ChallengeDto>

    @GET("challenges")
    fun getChallenges(): Call<List<ChallengeDto>>

    @POST("challenges/{challengeId}/accept")
    fun acceptChallenge(@Path("challengeId") challengeId: String): Call<ChallengeDto>

    @POST("challenges/{challengeId}/tasks/{taskId}/complete")
    fun completeTask(@Path("challengeId") challengeId: String, @Path("taskId") taskId: String): Call<ChallengeTaskDto>

    @POST("challenges/{challengeId}/submit")
    fun submitChallenge(@Path("challengeId") challengeId: String, @Body request: ChallengeSubmitRequest): Call<ChallengeEvaluationDto>
}
