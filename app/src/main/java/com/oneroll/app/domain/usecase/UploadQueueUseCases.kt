package com.oneroll.app.domain.usecase

import com.oneroll.app.data.model.UploadQueueItem
import com.oneroll.app.data.repository.UploadQueueRepository
import kotlinx.coroutines.flow.Flow
import java.io.File
import javax.inject.Inject

class QueuePhotoUploadUseCase @Inject constructor(
    private val uploadQueueRepository: UploadQueueRepository
) {
    suspend operator fun invoke(eventId: String, file: File): UploadQueueItem =
        uploadQueueRepository.enqueue(eventId, file)
}

class GetUploadStatusUseCase @Inject constructor(
    private val uploadQueueRepository: UploadQueueRepository
) {
    operator fun invoke(): Flow<List<UploadQueueItem>> =
        uploadQueueRepository.allItems()
}

class RetryUploadUseCase @Inject constructor(
    private val uploadQueueRepository: UploadQueueRepository
) {
    suspend operator fun invoke(queueId: String) =
        uploadQueueRepository.retry(queueId)
}
