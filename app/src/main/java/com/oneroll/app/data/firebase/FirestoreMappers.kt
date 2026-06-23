package com.oneroll.app.data.firebase

import com.google.firebase.firestore.DocumentSnapshot
import com.oneroll.app.data.model.Event
import com.oneroll.app.data.model.Guest
import com.oneroll.app.data.model.Payment
import com.oneroll.app.data.model.Photo
import com.oneroll.app.data.model.UserProfile

fun DocumentSnapshot.toUserProfile(): UserProfile? {
    if (!exists()) return null
    return UserProfile(
        userId = getString("userId") ?: id,
        anonymous = getBoolean("anonymous") ?: true,
        displayName = getString("displayName") ?: "",
        createdAt = getString("createdAt")
    )
}

fun UserProfile.toMap(): Map<String, Any?> = mapOf(
    "userId" to userId,
    "anonymous" to anonymous,
    "displayName" to displayName,
    "createdAt" to createdAt
)

fun DocumentSnapshot.toEvent(): Event? {
    if (!exists()) return null
    return Event(
        eventId = getString("eventId") ?: id,
        eventCode = getString("eventCode") ?: "",
        hostUserId = getString("hostUserId") ?: "",
        name = getString("name") ?: "",
        type = getString("type") ?: "",
        eventDate = getString("eventDate"),
        revealAt = getString("revealAt"),
        photoLimitPerGuest = getLong("photoLimitPerGuest") ?: 10L,
        allowDownload = getBoolean("allowDownload") ?: false,
        allowGuestView = getBoolean("allowGuestView") ?: true,
        coverImagePath = getString("coverImagePath") ?: "",
        createdAt = getString("createdAt"),
        updatedAt = getString("updatedAt"),
        status = getString("status") ?: "active",
        planType = getString("planType") ?: "free",
        paymentStatus = getString("paymentStatus") ?: "unpaid",
        paymentProvider = getString("paymentProvider") ?: "none",
        paidAt = getString("paidAt"),
        amount = getLong("amount") ?: 0L,
        currency = getString("currency") ?: "LKR",
        guestLimit = getLong("guestLimit") ?: 10L,
        downloadEnabled = getBoolean("downloadEnabled") ?: false,
        revealNowEnabled = getBoolean("revealNowEnabled") ?: false,
        expiresAt = getString("expiresAt")
    )
}

fun Event.toMap(): Map<String, Any?> = mapOf(
    "eventId" to eventId,
    "eventCode" to eventCode,
    "hostUserId" to hostUserId,
    "name" to name,
    "type" to type,
    "eventDate" to eventDate,
    "revealAt" to revealAt,
    "photoLimitPerGuest" to photoLimitPerGuest,
    "allowDownload" to allowDownload,
    "allowGuestView" to allowGuestView,
    "coverImagePath" to coverImagePath,
    "createdAt" to createdAt,
    "updatedAt" to updatedAt,
    "status" to status,
    "planType" to planType,
    "paymentStatus" to paymentStatus,
    "paymentProvider" to paymentProvider,
    "paidAt" to paidAt,
    "amount" to amount,
    "currency" to currency,
    "guestLimit" to guestLimit,
    "downloadEnabled" to downloadEnabled,
    "revealNowEnabled" to revealNowEnabled,
    "expiresAt" to expiresAt
)

fun DocumentSnapshot.toGuest(): Guest? {
    if (!exists()) return null
    return Guest(
        userId = getString("userId") ?: id,
        eventId = getString("eventId") ?: "",
        displayName = getString("displayName") ?: "",
        joinedAt = getString("joinedAt"),
        shotsUsed = getLong("shotsUsed") ?: 0L
    )
}

fun Guest.toMap(): Map<String, Any?> = mapOf(
    "userId" to userId,
    "eventId" to eventId,
    "displayName" to displayName,
    "joinedAt" to joinedAt,
    "shotsUsed" to shotsUsed
)

fun DocumentSnapshot.toPhoto(): Photo? {
    if (!exists()) return null
    return Photo(
        photoId = getString("photoId") ?: id,
        eventId = getString("eventId") ?: "",
        uploaderUserId = getString("uploaderUserId") ?: "",
        uploaderName = getString("uploaderName") ?: "",
        storagePath = getString("storagePath") ?: "",
        createdAt = getString("createdAt"),
        width = getLong("width") ?: 0L,
        height = getLong("height") ?: 0L,
        deleted = getBoolean("deleted") ?: false
    )
}

fun Photo.toMap(): Map<String, Any?> = mapOf(
    "photoId" to photoId,
    "eventId" to eventId,
    "uploaderUserId" to uploaderUserId,
    "uploaderName" to uploaderName,
    "storagePath" to storagePath,
    "createdAt" to createdAt,
    "width" to width,
    "height" to height,
    "deleted" to deleted
)

fun DocumentSnapshot.toPayment(): Payment? {
    if (!exists()) return null
    return Payment(
        paymentId = getString("paymentId") ?: id,
        eventId = getString("eventId") ?: "",
        hostUserId = getString("hostUserId") ?: "",
        planType = getString("planType") ?: "free",
        paymentStatus = getString("paymentStatus") ?: "unpaid",
        paymentProvider = getString("paymentProvider") ?: "none",
        amount = getLong("amount") ?: 0L,
        currency = getString("currency") ?: "LKR",
        createdAt = getString("createdAt"),
        updatedAt = getString("updatedAt"),
        paidAt = getString("paidAt"),
        providerReference = getString("providerReference") ?: ""
    )
}

fun Payment.toMap(): Map<String, Any?> = mapOf(
    "paymentId" to paymentId,
    "eventId" to eventId,
    "hostUserId" to hostUserId,
    "planType" to planType,
    "paymentStatus" to paymentStatus,
    "paymentProvider" to paymentProvider,
    "amount" to amount,
    "currency" to currency,
    "createdAt" to createdAt,
    "updatedAt" to updatedAt,
    "paidAt" to paidAt,
    "providerReference" to providerReference
)
