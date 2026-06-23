package com.oneroll.app.data.worker

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.hilt.work.HiltWorker
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.oneroll.app.data.repository.PhotoRepository
import com.oneroll.app.data.repository.UploadQueueRepository
import dagger.assisted.Assisted
import dagger.assisted.AssistedInject
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.concurrent.TimeUnit

@HiltWorker
class UploadSyncWorker @AssistedInject constructor(
    @Assisted context: Context,
    @Assisted params: WorkerParameters,
    private val uploadQueueRepository: UploadQueueRepository,
    private val photoRepository: PhotoRepository
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        val pending = uploadQueueRepository.getPending()
        if (pending.isEmpty()) return Result.success()

        var allSuccess = true
        for (item in pending) {
            try {
                uploadQueueRepository.markUploading(item.queueId)

                val file = File(item.localFilePath)
                if (!file.exists()) {
                    uploadQueueRepository.markFailed(item.queueId)
                    continue
                }

                // Upload via PhotoRepository (Supabase Storage + metadata insert)
                photoRepository.uploadPhoto(item.eventId, file)
                uploadQueueRepository.markCompleted(item.queueId)

                // Clean up local file after successful upload
                file.delete()
            } catch (e: Exception) {
                uploadQueueRepository.markFailed(item.queueId)
                allSuccess = false
            }
        }

        return if (allSuccess) Result.success() else Result.retry()
    }

    companion object {
        private const val WORK_NAME = "oneroll_upload_sync"

        fun enqueue(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val request = OneTimeWorkRequestBuilder<UploadSyncWorker>()
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .build()

            WorkManager.getInstance(context)
                .enqueueUniqueWork(WORK_NAME, ExistingWorkPolicy.REPLACE, request)
        }
    }
}
