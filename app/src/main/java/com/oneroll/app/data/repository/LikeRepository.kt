package com.oneroll.app.data.repository

import com.oneroll.app.data.model.Like
import com.oneroll.app.data.supabase.LikeRow
import io.github.jan.supabase.SupabaseClient
import com.oneroll.app.data.supabase.toDomain
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.realtime.PostgresAction
import io.github.jan.supabase.realtime.channel
import io.github.jan.supabase.realtime.postgresChangeFlow
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class LikeRepository @Inject constructor(
    private val supabase: SupabaseClient,
    private val authRepository: AuthRepository
) {

    fun likes(photoId: String): Flow<List<Like>> = callbackFlow {
        val rows = supabase.postgrest
            .from("photo_likes")
            .select { filter { eq("photo_id", photoId) } }
            .decodeList<LikeRow>()
            .map { it.toDomain() }
        trySend(rows)

        val channel = supabase.channel("likes-$photoId")
        val changes = channel.postgresChangeFlow<PostgresAction>(schema = "public") {
            table = "photo_likes"
            filter("photo_id", io.github.jan.supabase.realtime.PostgresChangeFilterType.EQ, photoId)
        }
        val job = kotlinx.coroutines.launch {
            changes.collect {
                val refreshed = supabase.postgrest
                    .from("photo_likes")
                    .select { filter { eq("photo_id", photoId) } }
                    .decodeList<LikeRow>()
                    .map { row -> row.toDomain() }
                trySend(refreshed)
            }
        }
        channel.subscribe()
        awaitClose { job.cancel(); channel.unsubscribe() }
    }

    fun isLiked(photoId: String): Flow<Boolean> = likes(photoId).map { likeList ->
        val uid = authRepository.userId
        likeList.any { it.userId == uid }
    }

    suspend fun toggleLike(photoId: String): Boolean {
        val uid = authRepository.userId ?: error("Not signed in.")
        val existing = supabase.postgrest
            .from("photo_likes")
            .select {
                filter {
                    eq("photo_id", photoId)
                    eq("user_id", uid)
                }
            }
            .decodeList<LikeRow>()

        return if (existing.isNotEmpty()) {
            // Unlike
            supabase.postgrest
                .from("photo_likes")
                .delete {
                    filter {
                        eq("photo_id", photoId)
                        eq("user_id", uid)
                    }
                }
            false
        } else {
            // Like
            supabase.postgrest.from("photo_likes").insert(
                LikeRow(photoId = photoId, userId = uid)
            )
            true
        }
    }
}
