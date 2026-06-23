package com.oneroll.app.domain.usecase

import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.repository.PhotoRepository
import java.io.File
import javax.inject.Inject

class UploadPhotoUseCase @Inject constructor(
    private val photoRepository: PhotoRepository
) {
    suspend operator fun invoke(eventId: String, file: File): Photo = photoRepository.uploadPhoto(eventId, file)
}
