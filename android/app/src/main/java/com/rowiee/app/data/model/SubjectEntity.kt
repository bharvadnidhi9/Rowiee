package com.rowiee.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.ForeignKey
import androidx.room.ColumnInfo
import androidx.room.Index
import java.util.Date

@Entity(
    tableName = "subjects",
    foreignKeys = [ForeignKey(
        entity = LearnerProfileEntity::class,
        parentColumns = ["id"],
        childColumns = ["learner_profile_id"],
        onDelete = ForeignKey.CASCADE
    )],
    indices = [Index("learner_profile_id")]
)
data class SubjectEntity(
    @PrimaryKey val id: String = java.util.UUID.randomUUID().toString(),
    @ColumnInfo(name = "learner_profile_id") val learnerProfileId: String,
    @ColumnInfo(name = "name") val name: String,
    @ColumnInfo(name = "description") val description: String = "",
    @ColumnInfo(name = "department_code") val departmentCode: String,
    @ColumnInfo(name = "status") val status: String = "active",
    @ColumnInfo(name = "created_at") @TypeConverters(DateConverter::class) val createdAt: Date = Date()
)
