package com.oneroll.app.ui.screens.album

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.repository.PhotoRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class AlbumViewModel @Inject constructor(private val photoRepository: PhotoRepository) : ViewModel() {
    private val _urls = MutableStateFlow<Map<String, String>>(emptyMap())
    val urls: StateFlow<Map<String, String>> = _urls

    fun resolve(photoId: String, storagePath: String) {
        if (_urls.value.containsKey(photoId)) return
        viewModelScope.launch {
            runCatching { photoRepository.downloadUrl(storagePath) }
                .onSuccess { _urls.value = _urls.value + (photoId to it) }
        }
    }
}
