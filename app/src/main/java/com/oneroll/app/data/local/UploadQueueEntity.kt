package com.oneroll.app.data.local

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "upload_queue")
data class UploadQueueEntity(
    @PrimaryKey
    @ColumnInfo(name = "queue_id") val queueId: String,
    @ColumnInfo(name = "event_id") val eventId: String,
    @ColumnInfo(name = "user_id") val userId: String,
    @ColumnInfo(name = "local_file_path") val localFilePath: String,
    @ColumnInfo(name = "storage_path") val storagePath: String,
    val status: String = "pending",     // pending, uploading, completed, failed
    val attempts: Int = 0,
    @ColumnInfo(name = "created_at") val createdAt: Long = System.currentTimeMillis(),
    @ColumnInfo(name = "updated_at") val updatedAt: Long = System.currentTimeMillis()
)
