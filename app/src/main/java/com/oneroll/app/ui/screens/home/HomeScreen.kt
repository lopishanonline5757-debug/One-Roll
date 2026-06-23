package com.oneroll.app.ui.screens.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.EmptyState
import com.oneroll.app.ui.components.EventCard
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollTextField
import com.oneroll.app.ui.components.OneRollTopBar

@Composable
fun HomeScreen(
    onCreate: () -> Unit,
    onJoin: () -> Unit,
    onOpenEvent: (String) -> Unit,
    onSettings: () -> Unit,
    viewModel: HomeViewModel = hiltViewModel()
) {
    val created by viewModel.createdEvents.collectAsState()
    val joined by viewModel.joinedEvents.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()

    Scaffold(
        topBar = {
            OneRollTopBar("OneRoll", action = {
                TextButton(onClick = onSettings) { Text("Settings") }
            })
        },
        floatingActionButton = {
            FloatingActionButton(onClick = onCreate, containerColor = MaterialTheme.colorScheme.primary) {
                Text("+", color = MaterialTheme.colorScheme.onPrimary)
            }
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Text(
                    "One event. One roll. Endless memories.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            // Search bar
            item {
                OneRollTextField(
                    value = searchQuery,
                    onValueChange = { viewModel.searchQuery.value = it },
                    label = "Search events"
                )
            }

            item { OneRollOutlinedButton("Join by invite code", onJoin) }
            item { Text("Created events", style = MaterialTheme.typography.titleLarge) }
            if (created.isEmpty()) {
                item { EmptyState("No hosted events yet", "Start a private roll for your next celebration.") }
            }
            items(created, key = { it.eventId }) { EventCard(it) { onOpenEvent(it.eventId) } }
            item {
                Text(
                    "Joined events",
                    style = MaterialTheme.typography.titleLarge,
                    modifier = Modifier.padding(top = 12.dp)
                )
            }
            if (joined.isEmpty()) {
                item { EmptyState("No joined events", "Scan a QR code or enter an invite code.") }
            }
            items(joined, key = { it.eventId }) { EventCard(it) { onOpenEvent(it.eventId) } }
        }
    }
}
