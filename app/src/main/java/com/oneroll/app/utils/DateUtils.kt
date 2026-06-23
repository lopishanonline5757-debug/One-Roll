package com.oneroll.app.utils

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.TimeUnit
import java.time.Instant

private val displayFormat = SimpleDateFormat("dd MMM yyyy, h:mm a", Locale.getDefault())

fun Date.asIsoString(): String = toInstant().toString()
fun String?.displayDate(): String = this?.let { runCatching { Date.from(Instant.parse(it)) }.getOrNull() }?.let(displayFormat::format) ?: "Not set"

fun String?.countdownText(): String {
    val target = this?.let { runCatching { Instant.parse(it).toEpochMilli() }.getOrNull() } ?: return "Reveal time not set"
    val remaining = target - System.currentTimeMillis()
    if (remaining <= 0) return "Revealed"
    val days = TimeUnit.MILLISECONDS.toDays(remaining)
    val hours = TimeUnit.MILLISECONDS.toHours(remaining) % 24
    val minutes = TimeUnit.MILLISECONDS.toMinutes(remaining) % 60
    return when {
        days > 0 -> "${days}d ${hours}h remaining"
        hours > 0 -> "${hours}h ${minutes}m remaining"
        else -> "${minutes}m remaining"
    }
}
