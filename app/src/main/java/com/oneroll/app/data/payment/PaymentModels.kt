package com.oneroll.app.data.payment

import com.oneroll.app.data.model.PaymentProvider
import com.oneroll.app.data.model.PlanType

data class PaymentRequest(
    val eventId: String,
    val planType: PlanType,
    val provider: PaymentProvider,
    val amount: Long,
    val currency: String
)

interface PaymentGateway {
    suspend fun startPayment(request: PaymentRequest): String
}

class UnconfiguredPaymentGateway : PaymentGateway {
    override suspend fun startPayment(request: PaymentRequest): String {
        error("Payment provider ${request.provider.name} is not configured.")
    }
}
