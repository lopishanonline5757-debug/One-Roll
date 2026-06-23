package com.oneroll.app.ui.screens.photoviewer

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Comment
import com.oneroll.app.data.model.Like
import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.repository.CommentRepository
import com.oneroll.app.data.repository.LikeRepository
import com.oneroll.app.data.repository.PhotoRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PhotoViewerUiState(
    val imageUrl: String? = null,
    val comments: List<Comment> = emptyList(),
    val likeCount: Int = 0,
    val isLiked: Boolean = false
)

@HiltViewModel
class PhotoViewerViewModel @Inject constructor(
    savedStateHandle: SavedStateHandle,
    private val photoRepository: PhotoRepository,
    private val commentRepository: CommentRepository,
    private val likeRepository: LikeRepository
) : ViewModel() {
    val eventId: String = checkNotNull(savedStateHandle["eventId"])
    val photoId: String = checkNotNull(savedStateHandle["photoId"])

    private val _imageUrl = MutableStateFlow<String?>(null)
    private val _commentText = MutableStateFlow("")
    val commentText: StateFlow<String> = _commentText

    val comments: StateFlow<List<Comment>> = commentRepository.comments(photoId)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val likes: StateFlow<List<Like>> = likeRepository.likes(photoId)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val isLiked: StateFlow<Boolean> = likeRepository.isLiked(photoId)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), false)

    init {
        viewModelScope.launch {
            // Resolve image URL from photo storage path
            // The photo data comes from the parent AlbumScreen; we just resolve the URL
            _imageUrl.value = null // Will be set by screen via resolveUrl()
        }
    }

    fun resolveUrl(storagePath: String) {
        if (_imageUrl.value != null) return
        viewModelScope.launch {
            _imageUrl.value = photoRepository.downloadUrl(storagePath)
        }
    }

    val imageUrl: StateFlow<String?> = _imageUrl

    fun toggleLike() {
        viewModelScope.launch { likeRepository.toggleLike(photoId) }
    }

    fun addComment(text: String) {
        if (text.isBlank()) return
        viewModelScope.launch {
            commentRepository.addComment(photoId, text)
            _commentText.value = ""
        }
    }

    fun updateCommentText(value: String) {
        _commentText.value = value
    }
}
