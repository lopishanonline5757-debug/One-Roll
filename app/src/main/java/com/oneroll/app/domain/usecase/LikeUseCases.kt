package com.oneroll.app.domain.usecase

import com.oneroll.app.data.model.Like
import com.oneroll.app.data.repository.LikeRepository
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class ToggleLikeUseCase @Inject constructor(
    private val likeRepository: LikeRepository
) {
    suspend operator fun invoke(photoId: String): Boolean =
        likeRepository.toggleLike(photoId)
}

class GetLikesUseCase @Inject constructor(
    private val likeRepository: LikeRepository
) {
    operator fun invoke(photoId: String): Flow<List<Like>> =
        likeRepository.likes(photoId)
}

class IsLikedUseCase @Inject constructor(
    private val likeRepository: LikeRepository
) {
    operator fun invoke(photoId: String): Flow<Boolean> =
        likeRepository.isLiked(photoId)
}
