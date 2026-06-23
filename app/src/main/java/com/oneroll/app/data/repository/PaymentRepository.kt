package com.oneroll.app.data.repository

import com.oneroll.app.data.model.OneRollPlans
import com.oneroll.app.data.model.Payment
import com.oneroll.app.data.model.PaymentProvider
import com.oneroll.app.data.model.PaymentStatus
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.data.payment.PaymentGateway
import com.oneroll.app.data.payment.PaymentRequest
import com.oneroll.app.data.supabase.PaymentRow
import io.github.jan.supabase.SupabaseClient
import com.oneroll.app.data.supabase.toDomain
import com.oneroll.app.data.supabase.toRow
import io.github.jan.supabase.postgrest.postgrest
import java.time.Instant
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PaymentRepository @Inject constructor(
    private val supabase: SupabaseClient,
    private val authRepository: AuthRepository,
    private val eventRepository: EventRepository,
    private val paymentGateway: PaymentGateway
) {
    suspend fun startUpgrade(
        eventId: String,
        planType: PlanType,
        provider: PaymentProvider,
        currency: String = "LKR"
    ): Payment {
        val uid = authRepository.userId ?: error("Not signed in.")
        val event = eventRepository.getEventById(eventId) ?: error("Event not found.")
        if (event.hostUserId != uid) error("Only the host can upgrade this event.")

        val plan = OneRollPlans.first { it.type == planType }
        val amount = if (currency == "INR") plan.inrPrice else plan.lkrPrice
        val paymentId = UUID.randomUUID().toString()
        val now = Instant.now().toString()

        val payment = Payment(
            paymentId = paymentId,
            eventId = eventId,
            hostUserId = uid,
            planType = planType.name,
            paymentStatus = PaymentStatus.pending.name,
            paymentProvider = provider.name,
            amount = amount,
            currency = currency,
            createdAt = now,
            updatedAt = now
        )

        supabase.postgrest.from("payments").insert(payment.toRow())

        eventRepository.updateEvent(
            eventId,
            mapOf(
                "payment_status" to PaymentStatus.pending.name,
                "payment_provider" to provider.name,
                "plan_type" to planType.name,
                "amount" to amount,
                "currency" to currency
            )
        )

        val reference = paymentGateway.startPayment(
            PaymentRequest(
                eventId = eventId,
                planType = planType,
                provider = provider,
                amount = amount,
                currency = currency
            )
        )

        return payment.copy(providerReference = reference)
    }

    suspend fun markPaymentSuccess(paymentId: String, providerReference: String = "") {
        val uid = authRepository.userId ?: error("Not signed in.")
        val rows = supabase.postgrest
            .from("payments")
            .select { filter { eq("payment_id", paymentId) } }
            .decodeList<PaymentRow>()
        val payment = rows.firstOrNull()?.toDomain() ?: error("Payment not found.")
        if (payment.hostUserId != uid) error("Unauthorized.")

        val now = Instant.now().toString()
        val plan = OneRollPlans.first { it.type == PlanType.valueOf(payment.planType) }

        supabase.postgrest
            .from("payments")
            .update({
                set("payment_status", PaymentStatus.paid.name)
                set("paid_at", now)
                set("updated_at", now)
                set("provider_reference", providerReference)
            }) {
                filter { eq("payment_id", paymentId) }
            }

        eventRepository.updateEvent(
            payment.eventId,
            mapOf(
                "plan_type" to payment.planType,
                "payment_status" to PaymentStatus.paid.name,
                "payment_provider" to payment.paymentProvider,
                "paid_at" to now,
                "amount" to payment.amount,
                "currency" to payment.currency,
                "guest_limit" to (plan.guestLimit ?: Long.MAX_VALUE),
                "photo_limit_per_guest" to (plan.photosPerGuest ?: Long.MAX_VALUE),
                "download_enabled" to plan.downloads,
                "allow_download" to plan.downloads,
                "reveal_now_enabled" to plan.revealNow
            )
        )
    }

    suspend fun markPaymentFailed(paymentId: String) {
        val uid = authRepository.userId ?: error("Not signed in.")
        val rows = supabase.postgrest
            .from("payments")
            .select { filter { eq("payment_id", paymentId) } }
            .decodeList<PaymentRow>()
        val payment = rows.firstOrNull()?.toDomain() ?: error("Payment not found.")
        if (payment.hostUserId != uid) error("Unauthorized.")

        val now = Instant.now().toString()
        supabase.postgrest
            .from("payments")
            .update({
                set("payment_status", PaymentStatus.failed.name)
                set("updated_at", now)
            }) {
                filter { eq("payment_id", paymentId) }
            }

        eventRepository.updateEvent(
            payment.eventId,
            mapOf("payment_status" to PaymentStatus.failed.name)
        )
    }
}
