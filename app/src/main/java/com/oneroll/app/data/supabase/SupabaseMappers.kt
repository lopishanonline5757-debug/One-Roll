package com.oneroll.app.data.supabase

import com.oneroll.app.data.model.Comment
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.Guest
import com.oneroll.app.data.model.Like
import com.oneroll.app.data.model.Payment
import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.model.UserProfile
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

// ── Supabase Row DTOs (snake_case columns) ──────────────────────────

@Serializable
data class UserRow(
    @SerialName("user_id") val userId: String = "",
    val anonymous: Boolean = true,
    @SerialName("display_name") val displayName: String = "",
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class EventRow(
    @SerialName("event_id") val eventId: String = "",
    @SerialName("event_code") val eventCode: String = "",
    @SerialName("host_user_id") val hostUserId: String = "",
    val name: String = "",
    val type: String = "",
    @SerialName("event_date") val eventDate: String? = null,
    @SerialName("reveal_at") val revealAt: String? = null,
    @SerialName("photo_limit_per_guest") val photoLimitPerGuest: Long = 10,
    @SerialName("allow_download") val allowDownload: Boolean = false,
    @SerialName("allow_guest_view") val allowGuestView: Boolean = true,
    @SerialName("cover_image_path") val coverImagePath: String = "",
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null,
    val status: String = "active",
    @SerialName("plan_type") val planType: String = "free",
    @SerialName("payment_status") val paymentStatus: String = "unpaid",
    @SerialName("payment_provider") val paymentProvider: String = "none",
    @SerialName("paid_at") val paidAt: String? = null,
    val amount: Long = 0,
    val currency: String = "LKR",
    @SerialName("guest_limit") val guestLimit: Long = 10,
    @SerialName("download_enabled") val downloadEnabled: Boolean = false,
    @SerialName("reveal_now_enabled") val revealNowEnabled: Boolean = false,
    @SerialName("expires_at") val expiresAt: String? = null
)

@Serializable
data class GuestRow(
    @SerialName("user_id") val userId: String = "",
    @SerialName("event_id") val eventId: String = "",
    @SerialName("display_name") val displayName: String = "",
    @SerialName("joined_at") val joinedAt: String? = null,
    @SerialName("shots_used") val shotsUsed: Long = 0
)

@Serializable
data class PhotoRow(
    @SerialName("photo_id") val photoId: String = "",
    @SerialName("event_id") val eventId: String = "",
    @SerialName("uploader_user_id") val uploaderUserId: String = "",
    @SerialName("uploader_name") val uploaderName: String = "",
    @SerialName("storage_path") val storagePath: String = "",
    @SerialName("created_at") val createdAt: String? = null,
    val width: Long = 0,
    val height: Long = 0,
    val deleted: Boolean = false
)

@Serializable
data class PaymentRow(
    @SerialName("payment_id") val paymentId: String = "",
    @SerialName("event_id") val eventId: String = "",
    @SerialName("host_user_id") val hostUserId: String = "",
    @SerialName("plan_type") val planType: String = "free",
    @SerialName("payment_status") val paymentStatus: String = "unpaid",
    @SerialName("payment_provider") val paymentProvider: String = "none",
    val amount: Long = 0,
    val currency: String = "LKR",
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null,
    @SerialName("paid_at") val paidAt: String? = null,
    @SerialName("provider_reference") val providerReference: String = ""
)

@Serializable
data class CommentRow(
    @SerialName("comment_id") val commentId: String = "",
    @SerialName("photo_id") val photoId: String = "",
    @SerialName("user_id") val userId: String = "",
    @SerialName("display_name") val displayName: String = "",
    val text: String = "",
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class LikeRow(
    @SerialName("photo_id") val photoId: String = "",
    @SerialName("user_id") val userId: String = "",
    @SerialName("created_at") val createdAt: String? = null
)

// ── Row → Domain mappers ────────────────────────────────────────────

fun UserRow.toDomain() = UserProfile(
    userId = userId,
    anonymous = anonymous,
    displayName = displayName,
    createdAt = createdAt
)

fun UserProfile.toRow() = UserRow(
    userId = userId,
    anonymous = anonymous,
    displayName = displayName,
    createdAt = createdAt
)

fun EventRow.toDomain() = Event(
    eventId = eventId,
    eventCode = eventCode,
    hostUserId = hostUserId,
    name = name,
    type = type,
    eventDate = eventDate,
    revealAt = revealAt,
    photoLimitPerGuest = photoLimitPerGuest,
    allowDownload = allowDownload,
    allowGuestView = allowGuestView,
    coverImagePath = coverImagePath,
    createdAt = createdAt,
    updatedAt = updatedAt,
    status = status,
    planType = planType,
    paymentStatus = paymentStatus,
    paymentProvider = paymentProvider,
    paidAt = paidAt,
    amount = amount,
    currency = currency,
    guestLimit = guestLimit,
    downloadEnabled = downloadEnabled,
    revealNowEnabled = revealNowEnabled,
    expiresAt = expiresAt
)

fun Event.toRow() = EventRow(
    eventId = eventId,
    eventCode = eventCode,
    hostUserId = hostUserId,
    name = name,
    type = type,
    eventDate = eventDate,
    revealAt = revealAt,
    photoLimitPerGuest = photoLimitPerGuest,
    allowDownload = allowDownload,
    allowGuestView = allowGuestView,
    coverImagePath = coverImagePath,
    createdAt = createdAt,
    updatedAt = updatedAt,
    status = status,
    planType = planType,
    paymentStatus = paymentStatus,
    paymentProvider = paymentProvider,
    paidAt = paidAt,
    amount = amount,
    currency = currency,
    guestLimit = guestLimit,
    downloadEnabled = downloadEnabled,
    revealNowEnabled = revealNowEnabled,
    expiresAt = expiresAt
)

fun GuestRow.toDomain() = Guest(
    userId = userId,
    eventId = eventId,
    displayName = displayName,
    joinedAt = joinedAt,
    shotsUsed = shotsUsed
)

fun Guest.toRow() = GuestRow(
    userId = userId,
    eventId = eventId,
    displayName = displayName,
    joinedAt = joinedAt,
    shotsUsed = shotsUsed
)

fun PhotoRow.toDomain() = Photo(
    photoId = photoId,
    eventId = eventId,
    uploaderUserId = uploaderUserId,
    uploaderName = uploaderName,
    storagePath = storagePath,
    createdAt = createdAt,
    width = width,
    height = height,
    deleted = deleted
)

fun Photo.toRow() = PhotoRow(
    photoId = photoId,
    eventId = eventId,
    uploaderUserId = uploaderUserId,
    uploaderName = uploaderName,
    storagePath = storagePath,
    createdAt = createdAt,
    width = width,
    height = height,
    deleted = deleted
)

fun PaymentRow.toDomain() = Payment(
    paymentId = paymentId,
    eventId = eventId,
    hostUserId = hostUserId,
    planType = planType,
    paymentStatus = paymentStatus,
    paymentProvider = paymentProvider,
    amount = amount,
    currency = currency,
    createdAt = createdAt,
    updatedAt = updatedAt,
    paidAt = paidAt,
    providerReference = providerReference
)

fun Payment.toRow() = PaymentRow(
    paymentId = paymentId,
    eventId = eventId,
    hostUserId = hostUserId,
    planType = planType,
    paymentStatus = paymentStatus,
    paymentProvider = paymentProvider,
    amount = amount,
    currency = currency,
    createdAt = createdAt,
    updatedAt = updatedAt,
    paidAt = paidAt,
    providerReference = providerReference
)

fun CommentRow.toDomain() = Comment(
    commentId = commentId,
    photoId = photoId,
    userId = userId,
    displayName = displayName,
    text = text,
    createdAt = createdAt
)

fun LikeRow.toDomain() = Like(
    photoId = photoId,
    userId = userId,
    createdAt = createdAt
)
