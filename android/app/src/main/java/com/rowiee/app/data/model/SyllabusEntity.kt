package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import androidx.room.TypeConverters
import java.util.Date

@Entity(
    tableName = "syllabuses",
    foreignKeys = [
        ForeignKey(
            entity = SubjectEntity::class,
            parentColumns = ["id"],
            childColumns = ["subject_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("subject_id")]
)
data class SyllabusEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "subject_id") val subjectId: String,
    @ColumnInfo(name = "title") val title: String,
    @ColumnInfo(name = "source_type") val sourceType: String = "manual",
    @ColumnInfo(name = "status") val status: String = "draft",
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date()
)
