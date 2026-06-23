package com.oneroll.app.ui.screens.manageevent

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollCard
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.screens.dashboard.EventViewModel
import com.oneroll.app.utils.displayDate

@Composable
fun ManageEventScreen(
    onBack: () -> Unit,
    onDeleted: () -> Unit,
    viewModel: EventViewModel = hiltViewModel()
) {
    val state by viewModel.uiState.collectAsState()
    val event = state.event
    OneRollScaffold("Manage Event", onBack) { padding ->
        LazyColumn(
            Modifier.padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (event == null) {
                item { Text("Loading") }
                return@LazyColumn
            }
            if (!state.isHost) {
                item { Text("Only the host can manage this event.") }
                return@LazyColumn
            }
            item {
                OneRollCard {
                    Text(event.name, style = MaterialTheme.typography.headlineMedium)
                    Text("Event date: ${event.eventDate.displayDate()}")
                    Text("Reveal: ${event.revealAt.displayDate()}")
                    Text("Plan: ${event.planType}")
                    Text("Status: ${event.status}")
                    Text("Downloads: ${if (event.downloadEnabled) "Enabled" else "Disabled"}")
                }
            }
            if (event.revealNowEnabled) {
                item { OneRollButton("Reveal now", viewModel::revealNow) }
            }
            item { OneRollOutlinedButton("End event", viewModel::endEvent) }
            item { OneRollOutlinedButton("Delete event") { viewModel.deleteEvent(onDeleted) } }
        }
    }
}
