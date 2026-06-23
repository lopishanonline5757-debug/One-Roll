package com.oneroll.app.ui.screens.dashboard

import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.CountdownCard
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollCard
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.components.QRCodeCard
import com.oneroll.app.utils.countdownText
import com.oneroll.app.utils.generateQrBitmap

@Composable
fun EventDashboardScreen(
    onBack: () -> Unit,
    onCamera: (String) -> Unit,
    onAlbum: (String) -> Unit,
    onManage: (String) -> Unit,
    onUpgrade: (String) -> Unit,
    onMembers: (String) -> Unit,
    onUploadStatus: () -> Unit,
    viewModel: EventViewModel = hiltViewModel()
) {
    val state by viewModel.uiState.collectAsState()
    val event = state.event
    val guest = state.currentGuest
    val context = LocalContext.current

    OneRollScaffold(event?.name ?: "Event", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (event == null) {
                item { Text("Loading event") }
                return@LazyColumn
            }

            item { CountdownCard(event) }

            if (state.isHost) {
                item { HostSummaryCard(event, state.guests.size, state.photos.size) }
                item {
                    val qr = remember(event.inviteLink) { generateQrBitmap(event.inviteLink) }
                    QRCodeCard(qr, event.eventCode, event.inviteLink)
                }
                item {
                    OneRollOutlinedButton("Share invite link") {
                        val share = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, "${event.name}\n${event.inviteLink}\nCode: ${event.eventCode}")
                        }
                        context.startActivity(Intent.createChooser(share, "Share OneRoll invite"))
                    }
                }
                item { OneRollOutlinedButton("Manage event") { onManage(event.eventId) } }
                item { OneRollOutlinedButton("Upgrade plan") { onUpgrade(event.eventId) } }
                item { OneRollOutlinedButton("View members") { onMembers(event.eventId) } }
            } else {
                item { GuestSummaryCard(event, guest) }
                if (!event.isRevealed) {
                    item {
                        OneRollCard {
                            Text("Photos will be revealed after the event.")
                            Text(event.revealAt.countdownText(), color = MaterialTheme.colorScheme.secondary)
                        }
                    }
                }
            }

            item { OneRollButton("Take photo", { onCamera(event.eventId) }) }
            item { OneRollOutlinedButton("Upload status", onClick = onUploadStatus) }
            item {
                val canViewAlbum = event.isRevealed && (state.isHost || event.allowGuestView)
                OneRollOutlinedButton(
                    text = if (canViewAlbum) "View album" else "View locked album",
                    onClick = { onAlbum(event.eventId) },
                    enabled = state.isHost || event.allowGuestView || !event.isRevealed
                )
            }
        }
    }
}

@Composable
private fun HostSummaryCard(event: com.oneroll.app.data.model.Event, guestCount: Int, photoCount: Int) {
    OneRollCard {
        Text(event.name, style = MaterialTheme.typography.headlineMedium)
        Text("${event.type} / ${event.planType}", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text("${guestCount} of ${if (event.guestLimit == Long.MAX_VALUE) "unlimited" else event.guestLimit} guests")
        Text("$photoCount photos uploaded")
        Text("${event.photoLimitPerGuest.takeIf { it != Long.MAX_VALUE } ?: "Unlimited"} photos per guest")
    }
}

@Composable
private fun GuestSummaryCard(
    event: com.oneroll.app.data.model.Event,
    guest: com.oneroll.app.data.model.Guest?
) {
    OneRollCard {
        Text(event.name, style = MaterialTheme.typography.headlineMedium)
        Text("You are a guest on this roll.", color = MaterialTheme.colorScheme.onSurfaceVariant)
        val remaining = guest?.shotsRemaining(event) ?: event.photoLimitPerGuest
        Text(
            if (remaining == Long.MAX_VALUE) "Unlimited shots remaining"
            else "$remaining shots remaining",
            color = MaterialTheme.colorScheme.secondary
        )
    }
}
