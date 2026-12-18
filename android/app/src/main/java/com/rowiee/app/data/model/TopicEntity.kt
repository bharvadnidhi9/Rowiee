package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import java.util.Date

@Entity(
    tableName = "topics",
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
data class TopicEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "subject_id") val subjectId: String,
    @ColumnInfo(name = "title") val title: String,
    @ColumnInfo(name = "description") val description: String = "",
    @ColumnInfo(name = "position") val position: Int = 0,
    @ColumnInfo(name = "status") val status: String = "not_started",
    @ColumnInfo(name = "mandatory") val mandatory: Boolean = true,
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date()
)
