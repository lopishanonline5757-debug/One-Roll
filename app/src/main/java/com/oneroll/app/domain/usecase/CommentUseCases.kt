package com.oneroll.app.domain.usecase

import com.oneroll.app.data.model.Comment
import com.oneroll.app.data.repository.CommentRepository
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class AddCommentUseCase @Inject constructor(
    private val commentRepository: CommentRepository
) {
    suspend operator fun invoke(photoId: String, text: String): Comment =
        commentRepository.addComment(photoId, text)
}

class GetCommentsUseCase @Inject constructor(
    private val commentRepository: CommentRepository
) {
    operator fun invoke(photoId: String): Flow<List<Comment>> =
        commentRepository.comments(photoId)
}
