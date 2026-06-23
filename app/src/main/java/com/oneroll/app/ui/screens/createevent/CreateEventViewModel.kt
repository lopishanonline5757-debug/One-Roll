package com.oneroll.app.ui.screens.createevent

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.EventType
import com.oneroll.app.data.model.OneRollPlans
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.data.repository.EventRepository
import com.oneroll.app.utils.ResultState
import com.oneroll.app.utils.asIsoString
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import java.util.Calendar
import javax.inject.Inject

@HiltViewModel
class CreateEventViewModel @Inject constructor(
    private val eventRepository: EventRepository
) : ViewModel() {
    val name = MutableStateFlow("")
    val eventType = MutableStateFlow(EventType.Wedding.name)
    val selectedPlan = MutableStateFlow(PlanType.free)
    val allowGuestView = MutableStateFlow(true)
    val allowDownload = MutableStateFlow(false)
    val eventDate = MutableStateFlow(defaultEventDate())
    val revealAt = MutableStateFlow(defaultRevealDate())
    val expiresAfterDays = MutableStateFlow(0) // 0 = never, 7, 30
    val coverImagePath = MutableStateFlow<String?>(null)

    private val _state = MutableStateFlow<ResultState<Event>>(ResultState.Idle)
    val state: StateFlow<ResultState<Event>> = _state

    fun applyPlanDefaults(planType: PlanType) {
        val plan = OneRollPlans.first { it.type == planType }
        allowDownload.value = plan.downloads
    }

    fun createEvent() {
        val cleanName = name.value.trim()
        if (cleanName.isBlank()) {
            _state.value = ResultState.Error("Add an event name.")
            return
        }
        viewModelScope.launch {
            _state.value = ResultState.Loading
            runCatching {
                eventRepository.createEvent(
                    name = cleanName,
                    type = eventType.value,
                    eventDate = eventDate.value,
                    revealAt = revealAt.value,
                    selectedPlan = selectedPlan.value,
                    allowGuestView = allowGuestView.value,
                    allowDownload = allowDownload.value,
                    expiresAt = computeExpiry(expiresAfterDays.value),
                    coverImagePath = coverImagePath.value
                )
            }.onSuccess { _state.value = ResultState.Success(it) }
                .onFailure { _state.value = ResultState.Error(it.message ?: "Could not create event", it) }
        }
    }

    private fun defaultEventDate(): String = Calendar.getInstance().time.asIsoString()

    private fun defaultRevealDate(): String {
        val calendar = Calendar.getInstance()
        calendar.add(Calendar.DAY_OF_YEAR, 1)
        return calendar.time.asIsoString()
    }

    private fun computeExpiry(days: Int): String? {
        if (days <= 0) return null
        val calendar = Calendar.getInstance()
        calendar.add(Calendar.DAY_OF_YEAR, days)
        return calendar.time.asIsoString()
    }
}
