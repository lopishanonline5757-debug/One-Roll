package com.oneroll.app.ui.screens.camera

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.repository.PhotoRepository
import com.oneroll.app.utils.ResultState
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import java.io.File
import javax.inject.Inject

@HiltViewModel
class CameraViewModel @Inject constructor(
    savedStateHandle: SavedStateHandle,
    private val photoRepository: PhotoRepository
) : ViewModel() {
    private val eventId: String = checkNotNull(savedStateHandle["eventId"])
    private val _uploadState = MutableStateFlow<ResultState<Photo>>(ResultState.Idle)
    val uploadState: StateFlow<ResultState<Photo>> = _uploadState

    fun upload(file: File) {
        viewModelScope.launch {
            _uploadState.value = ResultState.Loading
            runCatching { photoRepository.uploadPhoto(eventId, file) }
                .onSuccess { _uploadState.value = ResultState.Success(it) }
                .onFailure { _uploadState.value = ResultState.Error(it.message ?: "Upload failed", it) }
        }
    }
}
