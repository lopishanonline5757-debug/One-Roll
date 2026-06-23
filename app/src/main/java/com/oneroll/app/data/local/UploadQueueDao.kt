package com.oneroll.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface UploadQueueDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(item: UploadQueueEntity)

    @Query("SELECT * FROM upload_queue ORDER BY created_at DESC")
    fun observeAll(): Flow<List<UploadQueueEntity>>

    @Query("SELECT * FROM upload_queue ORDER BY created_at DESC")
    suspend fun getAll(): List<UploadQueueEntity>

    @Query("SELECT * FROM upload_queue WHERE status = 'pending' OR status = 'failed' ORDER BY created_at ASC LIMIT :limit")
    suspend fun getPending(limit: Int = 10): List<UploadQueueEntity>

    @Query("UPDATE upload_queue SET status = 'completed', updated_at = :now WHERE queue_id = :queueId")
    suspend fun markCompleted(queueId: String, now: Long = System.currentTimeMillis())

    @Query("UPDATE upload_queue SET status = 'failed', attempts = attempts + 1, updated_at = :now WHERE queue_id = :queueId")
    suspend fun markFailed(queueId: String, now: Long = System.currentTimeMillis())

    @Query("UPDATE upload_queue SET status = 'uploading', updated_at = :now WHERE queue_id = :queueId")
    suspend fun markUploading(queueId: String, now: Long = System.currentTimeMillis())

    @Query("UPDATE upload_queue SET status = 'pending', updated_at = :now WHERE queue_id = :queueId")
    suspend fun resetToPending(queueId: String, now: Long = System.currentTimeMillis())

    @Query("DELETE FROM upload_queue WHERE status = 'completed'")
    suspend fun clearCompleted()

    @Query("SELECT COUNT(*) FROM upload_queue WHERE status = 'uploading' OR status = 'pending'")
    fun observeActiveCount(): Flow<Int>
}
