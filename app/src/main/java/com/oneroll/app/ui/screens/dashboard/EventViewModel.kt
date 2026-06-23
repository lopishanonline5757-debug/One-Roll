package com.oneroll.app.ui.screens.dashboard

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.Guest
import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.repository.AuthRepository
import com.oneroll.app.data.repository.EventRepository
import com.oneroll.app.data.repository.PhotoRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

data class EventUiState(
    val event: Event? = null,
    val guests: List<Guest> = emptyList(),
    val photos: List<Photo> = emptyList(),
    val currentUserId: String = "",
    val currentGuest: Guest? = null
) {
    val isHost: Boolean get() = event?.hostUserId == currentUserId
}

@HiltViewModel
class EventViewModel @Inject constructor(
    savedStateHandle: SavedStateHandle,
    private val eventRepository: EventRepository,
    private val photoRepository: PhotoRepository,
    authRepository: AuthRepository
) : ViewModel() {
    private val eventId: String = checkNotNull(savedStateHandle["eventId"])

    val uiState: StateFlow<EventUiState> = combine(
        eventRepository.event(eventId),
        eventRepository.guests(eventId),
        photoRepository.photos(eventId)
    ) { event, guests, photos ->
        val uid = authRepository.userId.orEmpty()
        EventUiState(
            event = event,
            guests = guests,
            photos = photos,
            currentUserId = uid,
            currentGuest = guests.firstOrNull { it.userId == uid }
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), EventUiState())

    fun revealNow() = viewModelScope.launch { eventRepository.revealNow(eventId) }
    fun endEvent() = viewModelScope.launch { eventRepository.endEvent(eventId) }
    fun deleteEvent(onDeleted: () -> Unit = {}) {
        viewModelScope.launch {
            eventRepository.deleteEvent(eventId)
            onDeleted()
        }
    }

    fun deletePhoto(photoId: String) = viewModelScope.launch { photoRepository.markDeleted(eventId, photoId) }
}
