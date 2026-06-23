package com.oneroll.app.domain.usecase

import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.data.repository.EventRepository
import javax.inject.Inject

class CreateEventUseCase @Inject constructor(
    private val eventRepository: EventRepository
) {
    suspend operator fun invoke(
        name: String,
        type: String,
        eventDate: String,
        revealAt: String,
        planType: PlanType,
        allowGuestView: Boolean
    ): Event = eventRepository.createEvent(name, type, eventDate, revealAt, planType, allowGuestView)
}

class JoinEventByCodeUseCase @Inject constructor(
    private val eventRepository: EventRepository
) {
    suspend operator fun invoke(code: String): Event {
        val event = eventRepository.getEventByCode(code) ?: error("No event found for that invite code.")
        eventRepository.joinEvent(event)
        return event
    }
}
