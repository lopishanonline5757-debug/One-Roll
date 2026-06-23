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
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.oneroll.app.data.model.OneRollPlans
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.components.PricingPlanCard

@Composable
fun PricingScreen(onBack: () -> Unit) {
    OneRollScaffold("Pricing", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Text(
                    "Hosts pay only when upgrading event limits. Guests always join for free.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            items(OneRollPlans.size) { index ->
                val plan = OneRollPlans[index]
                PricingPlanCard(plan, selected = false, onClick = {})
            }
            item {
                Text(
                    "Payments are placeholders in this MVP. Connect Google Play Billing, PayHere, or Razorpay before production release.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
