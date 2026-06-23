package com.oneroll.app.data.model

import java.time.Instant

enum class EventType { Wedding, Birthday, Party, Trip, College, Corporate, Other }
enum class EventStatus { active, ended, deleted }
enum class PlanType { free, standard, premium, unlimited }
enum class PaymentStatus { unpaid, pending, paid, failed, refunded }
enum class PaymentProvider { none, google_play_billing, payhere, razorpay }
enum class UploadStatus { pending, uploading, completed, failed }

data class UserProfile(
    val userId: String = "",
    val anonymous: Boolean = true,
    val displayName: String = "",
    val createdAt: String? = null
)

data class Event(
    val eventId: String = "",
    val eventCode: String = "",
    val hostUserId: String = "",
    val name: String = "",
    val type: String = EventType.Wedding.name,
    val eventDate: String? = null,
    val revealAt: String? = null,
    val photoLimitPerGuest: Long = 10,
    val allowDownload: Boolean = false,
    val allowGuestView: Boolean = true,
    val coverImagePath: String = "",
    val createdAt: String? = null,
    val updatedAt: String? = null,
    val status: String = EventStatus.active.name,
    val planType: String = PlanType.free.name,
    val paymentStatus: String = PaymentStatus.unpaid.name,
    val paymentProvider: String = PaymentProvider.none.name,
    val paidAt: String? = null,
    val amount: Long = 0,
    val currency: String = "LKR",
    val guestLimit: Long = 10,
    val downloadEnabled: Boolean = false,
    val revealNowEnabled: Boolean = false,
    val expiresAt: String? = null
) {
    val inviteLink: String get() = "oneroll://join/$eventCode"
    val isRevealed: Boolean
        get() = revealAt?.let { Instant.parse(it).toEpochMilli() <= System.currentTimeMillis() } == true
    val isHostManageCapable: Boolean
        get() = planType == PlanType.premium.name || planType == PlanType.unlimited.name
}

data class Guest(
    val userId: String = "",
    val eventId: String = "",
    val displayName: String = "",
    val joinedAt: String? = null,
    val shotsUsed: Long = 0
) {
    fun shotsRemaining(event: Event): Long {
        val limit = event.photoLimitPerGuest
        if (limit == Long.MAX_VALUE) return Long.MAX_VALUE
        return (limit - shotsUsed).coerceAtLeast(0)
    }
}

data class Photo(
    val photoId: String = "",
    val eventId: String = "",
    val uploaderUserId: String = "",
    val uploaderName: String = "",
    val storagePath: String = "",
    val createdAt: String? = null,
    val width: Long = 0,
    val height: Long = 0,
    val deleted: Boolean = false
)

data class Payment(
    val paymentId: String = "",
    val eventId: String = "",
    val hostUserId: String = "",
    val planType: String = PlanType.free.name,
    val paymentStatus: String = PaymentStatus.unpaid.name,
    val paymentProvider: String = PaymentProvider.none.name,
    val amount: Long = 0,
    val currency: String = "LKR",
    val createdAt: String? = null,
    val updatedAt: String? = null,
    val paidAt: String? = null,
    val providerReference: String = ""
)

data class PricingPlan(
    val type: PlanType,
    val title: String,
    val guestLimit: Long?,
    val photosPerGuest: Long?,
    val lkrPrice: Long,
    val inrPrice: Long,
    val downloads: Boolean,
    val revealNow: Boolean,
    val deletePhotos: Boolean,
    val premiumAlbum: Boolean = false
)

val OneRollPlans = listOf(
    PricingPlan(PlanType.free, "Free Event", 10, 10, 0, 0, false, false, false),
    PricingPlan(PlanType.standard, "Standard Event", 50, 20, 1500, 399, true, false, false),
    PricingPlan(PlanType.premium, "Premium Event", 150, 30, 3500, 899, true, true, true),
    PricingPlan(PlanType.unlimited, "Unlimited Event", null, null, 7500, 1999, true, true, true, true)
)

data class Comment(
    val commentId: String = "",
    val photoId: String = "",
    val userId: String = "",
    val displayName: String = "",
    val text: String = "",
    val createdAt: String? = null
)

data class Like(
    val photoId: String = "",
    val userId: String = "",
    val createdAt: String? = null
)

data class UploadQueueItem(
    val queueId: String = "",
    val eventId: String = "",
    val userId: String = "",
    val localFilePath: String = "",
    val storagePath: String = "",
    val status: String = UploadStatus.pending.name,
    val attempts: Int = 0,
    val createdAt: String? = null,
    val updatedAt: String? = null
)
