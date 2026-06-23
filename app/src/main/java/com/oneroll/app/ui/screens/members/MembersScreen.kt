package com.oneroll.app.ui.screens.members

import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.data.model.Guest
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollCard
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.utils.displayDate

@Composable
fun MembersScreen(
    onBack: () -> Unit,
    viewModel: MembersViewModel = hiltViewModel()
) {
    val state by viewModel.uiState.collectAsState()
    val event = state.event
    val context = LocalContext.current

    OneRollScaffold("Members", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (event == null) {
                item { Text("Loading...") }
                return@LazyColumn
            }

            // Header
            item {
                Text(
                    "${state.guests.size} of ${if (event.guestLimit == Long.MAX_VALUE) "unlimited" else event.guestLimit} guests joined",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            // Invite button (host only)
            if (state.isHost) {
                item {
                    OneRollOutlinedButton("Share invite link") {
                        val share = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, "${event.name}\n${event.inviteLink}\nCode: ${event.eventCode}")
                        }
                        context.startActivity(Intent.createChooser(share, "Share OneRoll invite"))
                    }
                }
            }

            // Guest list
            items(state.guests, key = { it.userId }) { guest ->
                GuestCard(
                    guest = guest,
                    isHost = guest.userId == event.hostUserId,
                    event = event
                )
            }

            item { androidx.compose.foundation.layout.Box(modifier = Modifier.height(20.dp)) }
        }
    }
}(guest: Guest, isHost: Boolean, event: com.oneroll.app.data.model.Event) {
    OneRollCard {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        guest.displayName.ifBlank { "Guest" },
                        style = MaterialTheme.typography.titleLarge
                    )
                    if (isHost) {
                        Text(
                            "  HOST",
                            color = MaterialTheme.colorScheme.primary,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
                Text(
                    "Joined ${guest.joinedAt.displayDate()}",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Text(
                if (event.photoLimitPerGuest == Long.MAX_VALUE) "Unlimited"
                else "${guest.shotsRemaining(event)} left",
                color = MaterialTheme.colorScheme.secondary
            )
        }
    }
}
