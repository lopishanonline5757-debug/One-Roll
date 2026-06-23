package com.oneroll.app.ui.screens.join

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.repository.EventRepository
import com.oneroll.app.utils.ResultState
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class JoinViewModel @Inject constructor(private val eventRepository: EventRepository) : ViewModel() {
    val code = MutableStateFlow("")
    private val _state = MutableStateFlow<ResultState<Event>>(ResultState.Idle)
    val state: StateFlow<ResultState<Event>> = _state

    fun join(input: String = code.value) {
        viewModelScope.launch {
            _state.value = ResultState.Loading
            runCatching {
                val event = eventRepository.getEventByCode(input) ?: error("No event found for that invite code.")
                eventRepository.joinEvent(event)
                event
            }.onSuccess { _state.value = ResultState.Success(it) }
                .onFailure { _state.value = ResultState.Error(it.message ?: "Could not join event", it) }
        }
    }
}
