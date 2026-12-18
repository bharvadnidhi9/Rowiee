package com.rowiee.app.data.di

import com.rowiee.app.data.local.AppDatabase
import com.rowiee.app.data.remote.ApiService
import com.rowiee.app.data.remote.RetrofitClient
import com.rowiee.app.data.repository.*
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object RepositoryModule {

    @Provides
    @Singleton
    fun provideLearnerProfileRepository(database: AppDatabase): LearnerProfileRepository {
        return LearnerProfileRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideSubjectRepository(database: AppDatabase): SubjectRepository {
        return SubjectRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideTopicRepository(database: AppDatabase): TopicRepository {
        return TopicRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideLessonRepository(database: AppDatabase): LessonRepository {
        return LessonRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideAssessmentRepository(database: AppDatabase): AssessmentRepository {
        return AssessmentRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideAttemptRepository(database: AppDatabase): AttemptRepository {
        return AttemptRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideMasteryRepository(database: AppDatabase): MasteryRepository {
        return MasteryRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideRevisionRepository(database: AppDatabase): RevisionRepository {
        return RevisionRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideChallengeRepository(database: AppDatabase): ChallengeRepository {
        return ChallengeRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideSyllabusRepository(database: AppDatabase): SyllabusRepository {
        return SyllabusRepositoryImpl(database, null)
    }

    @Provides
    @Singleton
    fun provideApiService(): ApiService {
        return RetrofitClient.apiService
    }
}
