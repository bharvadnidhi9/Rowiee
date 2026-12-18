package com.rowiee.app.data.local

import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import android.content.Context
import com.rowiee.app.data.model.*

@Database(
    entities = [
        LearnerProfileEntity::class,
        SubjectEntity::class,
        TopicEntity::class,
        LessonEntity::class,
        AssessmentEntity::class,
        QuestionEntity::class,
        AttemptEntity::class,
        AnswerEntity::class,
        MasteryEntity::class,
        RevisionScheduleEntity::class,
        ChallengeEntity::class,
        ChallengeTaskEntity::class,
        ChallengeSubmissionEntity::class,
        ChallengeEvaluationEntity::class,
        SyllabusEntity::class
    ],
    version = 1,
    exportSchema = true
)
@TypeConverters(DateConverter::class)
abstract class AppDatabase : RoomDatabase() {
    abstract fun learnerProfileDao(): LearnerProfileDao
    abstract fun subjectDao(): SubjectDao
    abstract fun topicDao(): TopicDao
    abstract fun lessonDao(): LessonDao
    abstract fun assessmentDao(): AssessmentDao
    abstract fun questionDao(): QuestionDao
    abstract fun attemptDao(): AttemptDao
    abstract fun answerDao(): AnswerDao
    abstract fun masteryDao(): MasteryDao
    abstract fun revisionDao(): RevisionDao
    abstract fun challengeDao(): ChallengeDao
    abstract fun challengeTaskDao(): ChallengeTaskDao
    abstract fun challengeSubmissionDao(): ChallengeSubmissionDao
    abstract fun challengeEvaluationDao(): ChallengeEvaluationDao
    abstract fun syllabusDao(): SyllabusDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "rowiee_database"
                )
                    .fallbackToDestructiveMigration()
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
