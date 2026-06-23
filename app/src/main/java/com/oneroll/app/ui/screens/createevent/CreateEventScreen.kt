package com.oneroll.app.ui.screens.createevent

import android.app.DatePickerDialog
import android.app.TimePickerDialog
import android.widget.DatePicker
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.data.model.EventType
import com.oneroll.app.data.model.OneRollPlans
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.components.OneRollTextField
import com.oneroll.app.ui.components.PricingPlanCard
import com.oneroll.app.utils.ResultState
import com.oneroll.app.utils.displayDate
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateEventScreen(
    onBack: () -> Unit,
    onCreated: (String) -> Unit,
    onContinueToPricing: () -> Unit,
    viewModel: CreateEventViewModel = hiltViewModel()
) {
    val name by viewModel.name.collectAsState()
    val eventType by viewModel.eventType.collectAsState()
    val selectedPlan by viewModel.selectedPlan.collectAsState()
    val allowGuestView by viewModel.allowGuestView.collectAsState()
    val allowDownload by viewModel.allowDownload.collectAsState()
    val eventDate by viewModel.eventDate.collectAsState()
    val revealAt by viewModel.revealAt.collectAsState()
    val expiresAfterDays by viewModel.expiresAfterDays.collectAsState()
    val coverImagePath by viewModel.coverImagePath.collectAsState()
    val state by viewModel.state.collectAsState()
    var expanded by remember { mutableStateOf(false) }

    LaunchedEffect(state) {
        val success = state as? ResultState.Success ?: return@LaunchedEffect
        onCreated(success.data.eventId)
    }

    OneRollScaffold("Create Event", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item { OneRollTextField(name, { viewModel.name.value = it }, "Event name") }
            item {
                ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
                    OutlinedTextField(
                        value = eventType,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Event type") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded) },
                        modifier = Modifier.menuAnchor().fillMaxWidth()
                    )
                    ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                        EventType.entries.forEach { type ->
                            DropdownMenuItem(
                                text = { Text(type.name) },
                                onClick = {
                                    viewModel.eventType.value = type.name
                                    expanded = false
                                }
                            )
                        }
                    }
                }
            }
            item {
                OneRollCardDates(
                    eventDate,
                    revealAt,
                    { viewModel.eventDate.value = it },
                    { viewModel.revealAt.value = it }
                )
            }
            item {
                CoverImageUpload(coverImagePath) { viewModel.coverImagePath.value = it }
            }
            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Pricing plan", style = MaterialTheme.typography.titleLarge)
                    OneRollPlans.forEach { plan ->
                        PricingPlanCard(plan, selectedPlan == plan.type) {
                            viewModel.selectedPlan.value = plan.type
                            viewModel.applyPlanDefaults(plan.type)
                        }
                    }
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Allow downloads", modifier = Modifier.weight(1f))
                    Switch(
                        checked = allowDownload,
                        onCheckedChange = { viewModel.allowDownload.value = it },
                        enabled = selectedPlan != PlanType.free
                    )
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Guests can view after reveal", modifier = Modifier.weight(1f))
                    Switch(checked = allowGuestView, onCheckedChange = { viewModel.allowGuestView.value = it })
                }
            }
            item {
                Text("Auto-expiry", style = MaterialTheme.typography.titleLarge)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ExpiryChip("Never", expiresAfterDays == 0) { viewModel.expiresAfterDays.value = 0 }
                    ExpiryChip("7 days", expiresAfterDays == 7) { viewModel.expiresAfterDays.value = 7 }
                    ExpiryChip("30 days", expiresAfterDays == 30) { viewModel.expiresAfterDays.value = 30 }
                }
            }
            item {
                val loading = state is ResultState.Loading
                if (selectedPlan == PlanType.free) {
                    OneRollButton("Create Free Event", viewModel::createEvent, enabled = !loading)
                } else {
                    OneRollButton("Create Paid Event placeholder", viewModel::createEvent, enabled = !loading)
                    OneRollOutlinedButton("Continue to pricing", onContinueToPricing, enabled = !loading)
                }
                OneRollOutlinedButton("Cancel", onBack, enabled = !loading)
                val error = state as? ResultState.Error
                if (error != null) {
                    Text(error.message, color = MaterialTheme.colorScheme.error)
                }
            }
        }
    }
}

@Composable
private fun CoverImageUpload(coverImagePath: String?, onImageSelected: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("Cover image", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(8.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (coverImagePath != null) {
                    Text("Selected: ${coverImagePath.substringAfterLast('/')}")
                    OneRollOutlinedButton("Change cover image") {
                        onImageSelected("test-path-to-image.jpg")
                    }
                } else {
                    Box(
                        modifier = Modifier.fillMaxWidth().height(180.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Tap to upload cover image", color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("(In real implementation, this would open image picker)", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    OneRollButton("Upload cover image", { onImageSelected("test-path-to-image.jpg") })
                }
            }
        }
    }
}

@Composable
private fun OneRollCardDates(
    eventDate: String,
    revealDate: String,
    onEventDateChange: (String) -> Unit,
    onRevealDateChange: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("Event date", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(eventDate, style = MaterialTheme.typography.titleLarge)
            Button(onClick = { showDateTimePickerDialog(true, onEventDateChange) }) {
                Text("Select")
            }
        }
        Text("Reveal date", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(revealDate, style = MaterialTheme.typography.titleLarge)
            Button(onClick = { showDateTimePickerDialog(false, onRevealDateChange) }) {
                Text("Select")
            }
        }
    }
}

@Composable
private fun showDateTimePickerDialog(isEventDate: Boolean, onDateChange: (String) -> Unit) {
    val context = LocalContext.current
    val calendar = java.util.Calendar.getInstance()
    
    DatePickerDialog(
        context,
        { _: DatePicker, year: Int, month: Int, dayOfMonth: Int ->
            TimePickerDialog(
                context,
                { _: Int, hourOfDay: Int, minute: Int ->
                    val dateTime = LocalDateTime.of(year, month + 1, dayOfMonth, hourOfDay, minute)
                    val formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
                    onDateChange(dateTime.format(formatter))
                },
                calendar.get(java.util.Calendar.HOUR_OF_DAY),
                calendar.get(java.util.Calendar.MINUTE),
                true
            ).show()
        },
        calendar.get(java.util.Calendar.YEAR),
        calendar.get(java.util.Calendar.MONTH),
        calendar.get(java.util.Calendar.DAY_OF_MONTH)
    ).show()
}

@Composable
private fun ExpiryChip(label: String, selected: Boolean, onClick: () -> Unit) {
    val bg = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant
    val fg = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
    TextButton(onClick = onClick, colors = androidx.compose.material3.ButtonDefaults.textButtonColors(containerColor = bg, contentColor = fg)) {
        Text(label)
    }
}
