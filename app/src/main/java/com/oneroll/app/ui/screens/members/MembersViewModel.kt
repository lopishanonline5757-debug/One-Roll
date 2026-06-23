package com.oneroll.app.ui.screens.members

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.Guest
import com.oneroll.app.data.repository.AuthRepository
import com.oneroll.app.data.repository.EventRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

data class MembersUiState(
    val event: Event? = null,
    val guests: List<Guest> = emptyList(),
    val isHost: Boolean = false,
    val currentUserId: String = ""
)

@HiltViewModel
class MembersViewModel @Inject constructor(
    savedStateHandle: SavedStateHandle,
    private val eventRepository: EventRepository,
    authRepository: AuthRepository
) : ViewModel() {
    private val eventId: String = checkNotNull(savedStateHandle["eventId"])

    val uiState: StateFlow<MembersUiState> = combine(
        eventRepository.event(eventId),
        eventRepository.guests(eventId)
    ) { event, guests ->
        val uid = authRepository.userId.orEmpty()
        MembersUiState(
            event = event,
            guests = guests,
            isHost = event?.hostUserId == uid,
            currentUserId = uid
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), MembersUiState())
}
