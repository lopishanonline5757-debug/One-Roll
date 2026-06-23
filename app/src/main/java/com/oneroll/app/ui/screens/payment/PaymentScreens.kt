package com.oneroll.app.ui.screens.payment

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.data.model.OneRollPlans
import com.oneroll.app.data.model.PaymentProvider
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.components.PricingPlanCard
import com.oneroll.app.utils.ResultState

@Composable
fun UpgradeEventScreen(
    onBack: () -> Unit,
    onPaymentPending: (eventId: String, paymentId: String) -> Unit,
    viewModel: PaymentViewModel = hiltViewModel()
) {
    val selectedPlan by viewModel.selectedPlan.collectAsState()
    val currency by viewModel.currency.collectAsState()
    val state by viewModel.state.collectAsState()
    val error = state as? ResultState.Error

    LaunchedEffect(state) {
        val success = state as? ResultState.Success ?: return@LaunchedEffect
        onPaymentPending(success.data.eventId, success.data.paymentId)
    }

    OneRollScaffold("Upgrade Event", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Text(
                    "Choose a plan to unlock more guests, photos, and host controls.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            item {
                RowChoice("Currency: LKR", currency == "LKR") { viewModel.currency.value = "LKR" }
                RowChoice("Currency: INR", currency == "INR") { viewModel.currency.value = "INR" }
            }
            items(OneRollPlans.filter { it.type != PlanType.free }.size) { index ->
                val plan = OneRollPlans.filter { it.type != PlanType.free }[index]
                PricingPlanCard(plan, selectedPlan == plan.type) { viewModel.selectedPlan.value = plan.type }
            }
            item {
                OneRollButton(
                    text = "Pay with Google Play placeholder",
                    onClick = { viewModel.startUpgrade(PaymentProvider.google_play_billing) },
                    enabled = state !is ResultState.Loading
                )
            }
            item {
                OneRollOutlinedButton(
                    text = "Pay with PayHere placeholder",
                    onClick = { viewModel.startUpgrade(PaymentProvider.payhere) },
                    enabled = state !is ResultState.Loading
                )
            }
            item {
                OneRollOutlinedButton(
                    text = "Pay with Razorpay placeholder",
                    onClick = { viewModel.startUpgrade(PaymentProvider.razorpay) },
                    enabled = state !is ResultState.Loading
                )
            }
            if (error != null) {
                item { Text(error.message, color = MaterialTheme.colorScheme.error) }
            }
        }
    }
}

@Composable
private fun RowChoice(label: String, selected: Boolean, onClick: () -> Unit) {
    if (selected) {
        OneRollButton(label, onClick)
    } else {
        OneRollOutlinedButton(label, onClick)
    }
}

@Composable
fun PaymentPendingScreen(
    onBack: () -> Unit,
    onSuccess: (eventId: String) -> Unit,
    onFailed: (eventId: String) -> Unit,
    viewModel: PaymentViewModel = hiltViewModel()
) {
    val state by viewModel.confirmState.collectAsState()
    OneRollScaffold("Payment Pending", onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text("Your upgrade is pending.", style = MaterialTheme.typography.headlineMedium)
            Text(
                "This MVP simulates payment confirmation. In production, validate purchases on a trusted backend.",
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            OneRollButton("Simulate success", {
                viewModel.simulateSuccess(onSuccess)
            }, enabled = state !is ResultState.Loading)
            OneRollOutlinedButton("Simulate failure", {
                viewModel.simulateFailure(onFailed)
            }, enabled = state !is ResultState.Loading)
        }
    }
}

@Composable
fun PaymentSuccessScreen(onDone: () -> Unit) {
    PaymentStatusScreen(
        title = "Payment successful",
        message = "Your event plan has been upgraded.",
        onDone = onDone
    )
}

@Composable
fun PaymentFailedScreen(onDone: () -> Unit) {
    PaymentStatusScreen(
        title = "Payment failed",
        message = "We could not confirm your payment. Try again or choose another provider.",
        onDone = onDone
    )
}

@Composable
fun PaymentStatusScreen(title: String, message: String, onDone: () -> Unit) {
    OneRollScaffold(title) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).padding(20.dp),
            verticalArrangement = Arrangement.Center
        ) {
            Text(title, style = MaterialTheme.typography.headlineMedium)
            Text(message, color = MaterialTheme.colorScheme.onSurfaceVariant)
            OneRollButton("Done", onDone)
        }
    }
}
