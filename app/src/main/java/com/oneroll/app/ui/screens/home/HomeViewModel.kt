package com.oneroll.app.ui.screens.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.repository.EventRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class HomeViewModel @Inject constructor(private val eventRepository: EventRepository) : ViewModel() {
    val searchQuery = MutableStateFlow("")

    val createdEvents: StateFlow<List<Event>> = combine(
        eventRepository.createdEvents(),
        searchQuery
    ) { events, query ->
        if (query.isBlank()) events
        else events.filter {
            it.name.contains(query, ignoreCase = true) ||
            it.eventCode.contains(query, ignoreCase = true)
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    private val _joinedEvents = MutableStateFlow<List<Event>>(emptyList())
    val joinedEvents: StateFlow<List<Event>> = combine(
        _joinedEvents,
        searchQuery
    ) { events, query ->
        if (query.isBlank()) events
        else events.filter {
            it.name.contains(query, ignoreCase = true) ||
            it.eventCode.contains(query, ignoreCase = true)
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    init { refreshJoined() }

    fun refreshJoined() {
        viewModelScope.launch { _joinedEvents.value = eventRepository.joinedEvents() }
    }
}
