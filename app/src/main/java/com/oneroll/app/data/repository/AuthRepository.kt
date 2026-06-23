package com.oneroll.app.data.repository

import com.google.firebase.auth.FirebaseAuth
import io.github.jan.supabase.SupabaseClient
import com.oneroll.app.data.supabase.UserRow
import com.oneroll.app.data.supabase.toDomain
import com.oneroll.app.data.model.UserProfile
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Columns
import kotlinx.coroutines.tasks.await
import java.time.Instant
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val auth: FirebaseAuth,
    private val supabase: SupabaseClient
) {
    val userId: String? get() = auth.currentUser?.uid

    suspend fun ensureAnonymousUser(): String {
        auth.currentUser?.uid?.let { uid ->
            ensureSupabaseProfile(uid)
            return uid
        }
        val result = auth.signInAnonymously().await()
        val uid = result.user?.uid ?: error("Anonymous sign-in failed.")
        ensureSupabaseProfile(uid)
        return uid
    }

    private suspend fun ensureSupabaseProfile(uid: String) {
        val existing = supabase.postgrest
            .from("users")
            .select(columns = Columns.list("user_id")) {
                filter { eq("user_id", uid) }
            }
            .decodeList<UserRow>()

        if (existing.isEmpty()) {
            val row = UserRow(
                userId = uid,
                anonymous = true,
                displayName = "",
                createdAt = Instant.now().toString()
            )
            supabase.postgrest
                .from("users")
                .insert(row)
        }
    }
}
