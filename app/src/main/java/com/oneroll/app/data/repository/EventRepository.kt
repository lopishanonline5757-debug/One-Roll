package com.oneroll.app.data.repository

import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.EventStatus
import com.oneroll.app.data.model.Guest
import com.oneroll.app.data.model.OneRollPlans
import com.oneroll.app.data.model.PaymentProvider
import com.oneroll.app.data.model.PaymentStatus
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.data.supabase.EventRow
import com.oneroll.app.data.supabase.GuestRow
import io.github.jan.supabase.SupabaseClient
import com.oneroll.app.data.supabase.toDomain
import com.oneroll.app.data.supabase.toRow
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.realtime.channel
import io.github.jan.supabase.realtime.postgresChangeFlow
import io.github.jan.supabase.realtime.PostgresAction
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.map
import java.security.SecureRandom
import java.time.Instant
import java.util.Locale
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton
import kotlin.math.absoluteValue

@Singleton
class EventRepository @Inject constructor(
    private val supabase: SupabaseClient,
    private val authRepository: AuthRepository
) {

    // ── Real-time Flows ─────────────────────────────────────────────

    fun createdEvents(): Flow<List<Event>> = callbackFlow {
        val uid = authRepository.userId ?: authRepository.ensureAnonymousUser()
        // Initial load
        val events = supabase.postgrest
            .from("events")
            .select {
                filter {
                    eq("host_user_id", uid)
                    neq("status", EventStatus.deleted.name)
                }
                order("created_at", io.github.jan.supabase.postgrest.query.Order.DESCENDING)
            }
            .decodeList<EventRow>()
            .map { it.toDomain() }
        trySend(events)

        // Realtime subscription
        val channel = supabase.channel("created-events-$uid")
        val changes = channel.postgresChangeFlow<PostgresAction>(schema = "public") {
            table = "events"
            filter("host_user_id", io.github.jan.supabase.realtime.PostgresChangeFilterType.EQ, uid)
        }
        val job = kotlinx.coroutines.launch {
            changes.collect {
                val refreshed = supabase.postgrest
                    .from("events")
                    .select {
                        filter {
                            eq("host_user_id", uid)
                            neq("status", EventStatus.deleted.name)
                        }
                        order("created_at", io.github.jan.supabase.postgrest.query.Order.DESCENDING)
                    }
                    .decodeList<EventRow>()
                    .map { row -> row.toDomain() }
                trySend(refreshed)
            }
        }
        channel.subscribe()
        awaitClose { job.cancel(); channel.unsubscribe() }
    }

    fun event(eventId: String): Flow<Event?> = callbackFlow {
        // Initial load
        val rows = supabase.postgrest
            .from("events")
            .select {
                filter {
                    eq("event_id", eventId)
                    neq("status", EventStatus.deleted.name)
                }
            }
            .decodeList<EventRow>()
        trySend(rows.firstOrNull()?.toDomain())

        // Realtime subscription
        val channel = supabase.channel("event-$eventId")
        val changes = channel.postgresChangeFlow<PostgresAction>(schema = "public") {
            table = "events"
            filter("event_id", io.github.jan.supabase.realtime.PostgresChangeFilterType.EQ, eventId)
        }
        val job = kotlinx.coroutines.launch {
            changes.collect {
                val refreshed = supabase.postgrest
                    .from("events")
                    .select {
                        filter {
                            eq("event_id", eventId)
                            neq("status", EventStatus.deleted.name)
                        }
                    }
                    .decodeList<EventRow>()
                trySend(refreshed.firstOrNull()?.toDomain())
            }
        }
        channel.subscribe()
        awaitClose { job.cancel(); channel.unsubscribe() }
    }

    // ── One-shot queries ────────────────────────────────────────────

    suspend fun getEventById(eventId: String): Event? {
        val rows = supabase.postgrest
            .from("events")
            .select {
                filter {
                    eq("event_id", eventId)
                    neq("status", EventStatus.deleted.name)
                }
            }
            .decodeList<EventRow>()
        return rows.firstOrNull()?.toDomain()
    }

    suspend fun getEventByCode(code: String): Event? {
        val normalized = code.trim().uppercase(Locale.US)
            .removePrefix("ONEROLL://JOIN/")
            .substringAfterLast("/")
        val rows = supabase.postgrest
            .from("events")
            .select {
                filter {
                    eq("event_code", normalized)
                    neq("status", EventStatus.deleted.name)
                }
                limit(1)
            }
            .decodeList<EventRow>()
        return rows.firstOrNull()?.toDomain()
    }

    // ── Create / Join / Mutate ──────────────────────────────────────

    suspend fun createEvent(
        name: String,
        type: String,
        eventDate: String,
        revealAt: String,
        selectedPlan: PlanType,
        allowGuestView: Boolean,
        allowDownload: Boolean = OneRollPlans.first { it.type == selectedPlan }.downloads,
        expiresAt: String? = null,
        coverImagePath: String? = null
    ): Event {
        val uid = authRepository.userId ?: authRepository.ensureAnonymousUser()
        val plan = OneRollPlans.first { it.type == selectedPlan }
        val eventId = UUID.randomUUID().toString()
        val event = Event(
            eventId = eventId,
            eventCode = uniqueCode(),
            hostUserId = uid,
            name = name.trim(),
            type = type,
            eventDate = eventDate,
            revealAt = revealAt,
            photoLimitPerGuest = plan.photosPerGuest ?: Long.MAX_VALUE,
            allowDownload = allowDownload,
            allowGuestView = allowGuestView,
            coverImagePath = coverImagePath,
            createdAt = Instant.now().toString(),
            updatedAt = Instant.now().toString(),
            status = EventStatus.active.name,
            planType = selectedPlan.name,
            paymentStatus = if (selectedPlan == PlanType.free) PaymentStatus.unpaid.name else PaymentStatus.pending.name,
            paymentProvider = if (selectedPlan == PlanType.free) PaymentProvider.none.name else PaymentProvider.google_play_billing.name,
            amount = plan.lkrPrice,
            currency = "LKR",
            guestLimit = plan.guestLimit ?: Long.MAX_VALUE,
            downloadEnabled = plan.downloads,
            revealNowEnabled = plan.revealNow,
            expiresAt = expiresAt
        )
        supabase.postgrest.from("events").insert(event.toRow())
        joinEvent(event, "Host")
        return event
    }

    suspend fun joinEvent(event: Event, displayName: String = ""): Guest {
        val uid = authRepository.userId ?: authRepository.ensureAnonymousUser()
        if (event.status != EventStatus.active.name) error("This event is no longer active.")

        // Check if already joined
        val existing = supabase.postgrest
            .from("event_guests")
            .select {
                filter {
                    eq("event_id", event.eventId)
                    eq("user_id", uid)
                }
            }
            .decodeList<GuestRow>()
        if (existing.isNotEmpty()) return existing.first().toDomain()

        // Check guest limit
        val liveEvent = getEventById(event.eventId) ?: error("Event not found.")
        if (liveEvent.status != EventStatus.active.name) error("This event is no longer active.")
        val guestCount = supabase.postgrest
            .from("event_guests")
            .select { filter { eq("event_id", event.eventId) } }
            .decodeList<GuestRow>()
            .size
        if (guestCount.toLong() >= liveEvent.guestLimit) {
            error("Guest limit reached. Ask the host to upgrade this event.")
        }

        val guest = Guest(
            userId = uid,
            eventId = event.eventId,
            displayName = displayName.ifBlank { "Guest" },
            joinedAt = Instant.now().toString(),
            shotsUsed = 0
        )
        supabase.postgrest.from("event_guests").insert(guest.toRow())
        return guest
    }

    suspend fun joinedEvents(): List<Event> {
        val uid = authRepository.userId ?: return emptyList()
        val guestRows = supabase.postgrest
            .from("event_guests")
            .select { filter { eq("user_id", uid) } }
            .decodeList<GuestRow>()
        return guestRows
            .mapNotNull { guest ->
                guest.eventId.takeIf { it.isNotBlank() }?.let { getEventById(it) }
            }
            .distinctBy { it.eventId }
    }

    fun guests(eventId: String): Flow<List<Guest>> = callbackFlow {
        val initial = supabase.postgrest
            .from("event_guests")
            .select {
                filter { eq("event_id", eventId) }
                order("joined_at", io.github.jan.supabase.postgrest.query.Order.ASCENDING)
            }
            .decodeList<GuestRow>()
            .map { it.toDomain() }
        trySend(initial)

        val channel = supabase.channel("guests-$eventId")
        val changes = channel.postgresChangeFlow<PostgresAction>(schema = "public") {
            table = "event_guests"
            filter("event_id", io.github.jan.supabase.realtime.PostgresChangeFilterType.EQ, eventId)
        }
        val job = kotlinx.coroutines.launch {
            changes.collect {
                val refreshed = supabase.postgrest
                    .from("event_guests")
                    .select {
                        filter { eq("event_id", eventId) }
                        order("joined_at", io.github.jan.supabase.postgrest.query.Order.ASCENDING)
                    }
                    .decodeList<GuestRow>()
                    .map { row -> row.toDomain() }
                trySend(refreshed)
            }
        }
        channel.subscribe()
        awaitClose { job.cancel(); channel.unsubscribe() }
    }

    suspend fun currentGuest(eventId: String): Guest? {
        val uid = authRepository.userId ?: return null
        val rows = supabase.postgrest
            .from("event_guests")
            .select {
                filter {
                    eq("event_id", eventId)
                    eq("user_id", uid)
                }
            }
            .decodeList<GuestRow>()
        return rows.firstOrNull()?.toDomain()
    }

    suspend fun incrementShots(eventId: String) {
        val uid = authRepository.userId ?: error("Not signed in.")
        val current = supabase.postgrest
            .from("event_guests")
            .select {
                filter {
                    eq("event_id", eventId)
                    eq("user_id", uid)
                }
            }
            .decodeList<GuestRow>()
            .firstOrNull() ?: return
        val newCount = current.shotsUsed + 1
        supabase.postgrest
            .from("event_guests")
            .update({ set("shots_used", newCount) }) {
                filter {
                    eq("event_id", eventId)
                    eq("user_id", uid)
                }
            }
    }

    suspend fun updateEvent(eventId: String, updates: Map<String, Any?>) {
        val payload = updates.filterValues { it != null }.toMutableMap()
        payload["updated_at"] = Instant.now().toString()
        supabase.postgrest
            .from("events")
            .update(updates = {
                payload.forEach { (key, value) ->
                    set(key, value.toString())
                }
            }) {
                filter { eq("event_id", eventId) }
            }
    }

    suspend fun revealNow(eventId: String) {
        updateEvent(eventId, mapOf("reveal_at" to Instant.now().toString()))
    }

    suspend fun endEvent(eventId: String) {
        updateEvent(eventId, mapOf("status" to EventStatus.ended.name))
    }

    suspend fun deleteEvent(eventId: String) {
        updateEvent(eventId, mapOf("status" to EventStatus.deleted.name))
    }

    private suspend fun uniqueCode(): String {
        repeat(8) {
            val code = "OR" + SecureRandom().nextInt().absoluteValue.toString(36).take(6).uppercase(Locale.US).padEnd(6, '7')
            val exists = supabase.postgrest
                .from("events")
                .select { filter { eq("event_code", code) }; limit(1) }
                .decodeList<EventRow>()
                .isNotEmpty()
            if (!exists) return code
        }
        return "OR${System.currentTimeMillis().toString(36).takeLast(6).uppercase(Locale.US)}"
    }
}
