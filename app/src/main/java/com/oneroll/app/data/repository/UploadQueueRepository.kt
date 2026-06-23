package com.oneroll.app.data.repository

import com.oneroll.app.data.local.OneRollDatabase
import com.oneroll.app.data.local.UploadQueueEntity
import com.oneroll.app.data.model.UploadQueueItem
import com.oneroll.app.data.model.UploadStatus
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.io.File
import java.time.Instant
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UploadQueueRepository @Inject constructor(
    private val database: OneRollDatabase,
    private val authRepository: AuthRepository
) {
    private val dao = database.uploadQueueDao()

    fun allItems(): Flow<List<UploadQueueItem>> = dao.observeAll().map { entities ->
        entities.map { it.toDomain() }
    }

    fun activeCount(): Flow<Int> = dao.observeActiveCount()

    suspend fun enqueue(eventId: String, file: File): UploadQueueItem {
        val uid = authRepository.userId ?: error("Not signed in.")
        val queueId = UUID.randomUUID().toString()
        val storagePath = "events/$eventId/photos/$uid/$queueId.jpg"
        val now = System.currentTimeMillis()

        val entity = UploadQueueEntity(
            queueId = queueId,
            eventId = eventId,
            userId = uid,
            localFilePath = file.absolutePath,
            storagePath = storagePath,
            status = UploadStatus.pending.name,
            attempts = 0,
            createdAt = now,
            updatedAt = now
        )
        dao.insert(entity)
        return entity.toDomain()
    }

    suspend fun getPending(): List<UploadQueueEntity> = dao.getPending()

    suspend fun markUploading(queueId: String) = dao.markUploading(queueId)

    suspend fun markCompleted(queueId: String) = dao.markCompleted(queueId)

    suspend fun markFailed(queueId: String) = dao.markFailed(queueId)

    suspend fun retry(queueId: String) = dao.resetToPending(queueId)

    suspend fun clearCompleted() = dao.clearCompleted()

    private fun UploadQueueEntity.toDomain() = UploadQueueItem(
        queueId = queueId,
        eventId = eventId,
        userId = userId,
        localFilePath = localFilePath,
        storagePath = storagePath,
        status = status,
        attempts = attempts,
        createdAt = Instant.ofEpochMilli(createdAt).toString(),
        updatedAt = Instant.ofEpochMilli(updatedAt).toString()
    )
}
