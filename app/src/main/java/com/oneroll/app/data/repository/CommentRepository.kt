package com.oneroll.app.data.repository

import com.oneroll.app.data.model.Comment
import com.oneroll.app.data.supabase.CommentRow
import io.github.jan.supabase.SupabaseClient
import com.oneroll.app.data.supabase.toDomain
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.realtime.PostgresAction
import io.github.jan.supabase.realtime.channel
import io.github.jan.supabase.realtime.postgresChangeFlow
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import java.time.Instant
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class CommentRepository @Inject constructor(
    private val supabase: SupabaseClient,
    private val authRepository: AuthRepository
) {

    fun comments(photoId: String): Flow<List<Comment>> = callbackFlow {
        val rows = supabase.postgrest
            .from("photo_comments")
            .select {
                filter { eq("photo_id", photoId) }
                order("created_at", io.github.jan.supabase.postgrest.query.Order.ASCENDING)
            }
            .decodeList<CommentRow>()
            .map { it.toDomain() }
        trySend(rows)

        val channel = supabase.channel("comments-$photoId")
        val changes = channel.postgresChangeFlow<PostgresAction>(schema = "public") {
            table = "photo_comments"
            filter("photo_id", io.github.jan.supabase.realtime.PostgresChangeFilterType.EQ, photoId)
        }
        val job = kotlinx.coroutines.launch {
            changes.collect {
                val refreshed = supabase.postgrest
                    .from("photo_comments")
                    .select {
                        filter { eq("photo_id", photoId) }
                        order("created_at", io.github.jan.supabase.postgrest.query.Order.ASCENDING)
                    }
                    .decodeList<CommentRow>()
                    .map { row -> row.toDomain() }
                trySend(refreshed)
            }
        }
        channel.subscribe()
        awaitClose { job.cancel(); channel.unsubscribe() }
    }

    suspend fun addComment(photoId: String, text: String): Comment {
        val uid = authRepository.userId ?: error("Not signed in.")
        val commentId = UUID.randomUUID().toString()
        val comment = Comment(
            commentId = commentId,
            photoId = photoId,
            userId = uid,
            displayName = "",
            text = text.trim(),
            createdAt = Instant.now().toString()
        )
        supabase.postgrest.from("photo_comments").insert(
            CommentRow(
                commentId = commentId,
                photoId = photoId,
                userId = uid,
                displayName = "",
                text = comment.text,
                createdAt = comment.createdAt
            )
        )
        return comment
    }
}
