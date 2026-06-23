package com.oneroll.app.data.repository

import android.graphics.BitmapFactory
import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.supabase.PhotoRow
import io.github.jan.supabase.SupabaseClient
import com.oneroll.app.data.supabase.GuestRow
import com.oneroll.app.data.supabase.toDomain
import com.oneroll.app.data.supabase.toRow
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.realtime.PostgresAction
import io.github.jan.supabase.realtime.channel
import io.github.jan.supabase.realtime.postgresChangeFlow
import io.github.jan.supabase.storage.storage
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import java.io.ByteArrayOutputStream
import java.io.File
import java.time.Instant
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PhotoRepository @Inject constructor(
    private val supabase: SupabaseClient,
    private val authRepository: AuthRepository,
    private val eventRepository: EventRepository
) {
    private val bucketName = "event-photos"

    fun photos(eventId: String): Flow<List<Photo>> = callbackFlow {
        // Initial load
        val rows = supabase.postgrest
            .from("event_photos")
            .select {
                filter {
                    eq("event_id", eventId)
                    eq("deleted", false)
                }
                order("created_at", io.github.jan.supabase.postgrest.query.Order.DESCENDING)
            }
            .decodeList<PhotoRow>()
            .map { it.toDomain() }
        trySend(rows)

        // Realtime
        val channel = supabase.channel("photos-$eventId")
        val changes = channel.postgresChangeFlow<PostgresAction>(schema = "public") {
            table = "event_photos"
            filter("event_id", io.github.jan.supabase.realtime.PostgresChangeFilterType.EQ, eventId)
        }
        val job = kotlinx.coroutines.launch {
            changes.collect {
                val refreshed = supabase.postgrest
                    .from("event_photos")
                    .select {
                        filter {
                            eq("event_id", eventId)
                            eq("deleted", false)
                        }
                        order("created_at", io.github.jan.supabase.postgrest.query.Order.DESCENDING)
                    }
                    .decodeList<PhotoRow>()
                    .map { row -> row.toDomain() }
                trySend(refreshed)
            }
        }
        channel.subscribe()
        awaitClose { job.cancel(); channel.unsubscribe() }
    }

    suspend fun uploadPhoto(eventId: String, file: File): Photo {
        val uid = authRepository.userId ?: error("Not signed in.")
        val event = eventRepository.getEventById(eventId) ?: error("Event not found.")
        val guest = eventRepository.currentGuest(eventId) ?: error("Join this event before taking photos.")

        val bitmap = BitmapFactory.decodeFile(file.absolutePath)
            ?: error("Could not read captured photo.")
        val bytes = ByteArrayOutputStream().use { out ->
            bitmap.compress(Bitmap.CompressFormat.JPEG, 82, out)
            out.toByteArray()
        }

        val photoId = UUID.randomUUID().toString()
        val storagePath = "events/$eventId/photos/$uid/$photoId.jpg"

        // Upload to Supabase Storage
        supabase.storage.from(bucketName).upload(storagePath, bytes) {
            upsert = false
        }

        // Check shot limit
        val guestRows = supabase.postgrest
            .from("event_guests")
            .select {
                filter {
                    eq("event_id", eventId)
                    eq("user_id", uid)
                }
            }
            .decodeList<GuestRow>()
        val shotsUsed = guestRows.firstOrNull()?.shotsUsed ?: 0L
        if (shotsUsed >= event.photoLimitPerGuest) {
            error("Photo limit reached for this roll.")
        }

        val photo = Photo(
            photoId = photoId,
            eventId = eventId,
            uploaderUserId = uid,
            uploaderName = guest.displayName,
            storagePath = storagePath,
            createdAt = Instant.now().toString(),
            width = bitmap.width.toLong(),
            height = bitmap.height.toLong(),
            deleted = false
        )

        // Insert photo metadata
        supabase.postgrest.from("event_photos").insert(photo.toRow())

        // Increment shot count
        supabase.postgrest
            .from("event_guests")
            .update({ set("shots_used", (shotsUsed + 1).toString()) }) {
                filter {
                    eq("event_id", eventId)
                    eq("user_id", uid)
                }
            }

        return photo
    }

    suspend fun downloadUrl(storagePath: String): String {
        return supabase.storage.from(bucketName).publicUrl(storagePath)
    }

    suspend fun markDeleted(eventId: String, photoId: String) {
        supabase.postgrest
            .from("event_photos")
            .update({ set("deleted", "true") }) {
                filter {
                    eq("photo_id", photoId)
                    eq("event_id", eventId)
                }
            }
    }
}
