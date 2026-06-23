package com.oneroll.app.ui.screens.uploadstatus

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.data.model.UploadQueueItem
import com.oneroll.app.data.model.UploadStatus
import com.oneroll.app.ui.components.EmptyState
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollCard
import com.oneroll.app.ui.components.OneRollScaffold

@Composable
fun UploadStatusScreen(
    onBack: () -> Unit,
    viewModel: UploadStatusViewModel = hiltViewModel()
) {
    val items by viewModel.items.collectAsState()
    val context = LocalContext.current

    OneRollScaffold("Upload Status", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "${items.count { it.status != UploadStatus.completed.name }} pending",
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    TextButton(onClick = { viewModel.triggerSync(context) }) {
                        Text("Sync now", fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            if (items.isEmpty()) {
                item {
                    EmptyState(
                        "No uploads",
                        "Photos you capture will appear here for syncing."
                    )
                }
            }

            items(items, key = { it.queueId }) { item ->
                UploadItemCard(
                    item = item,
                    onRetry = { viewModel.retry(item.queueId) }
                )
            }
        }
    }
}

@Composable
private fun UploadItemCard(item: UploadQueueItem, onRetry: () -> Unit) {
    val statusColor = when (item.status) {
        UploadStatus.completed.name -> MaterialTheme.colorScheme.primary
        UploadStatus.failed.name -> MaterialTheme.colorScheme.error
        UploadStatus.uploading.name -> MaterialTheme.colorScheme.secondary
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }

    OneRollCard {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            androidx.compose.foundation.layout.Column(modifier = Modifier.weight(1f)) {
                Text(
                    item.storagePath.substringAfterLast("/"),
                    style = MaterialTheme.typography.bodyLarge,
                    maxLines = 1
                )
                Text(
                    item.status.replaceFirstChar { it.uppercase() },
                    color = statusColor,
                    fontWeight = FontWeight.SemiBold
                )
                if (item.attempts > 0) {
                    Text(
                        "Attempt ${item.attempts}",
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            if (item.status == UploadStatus.failed.name) {
                TextButton(onClick = onRetry) {
                    Text("Retry")
                }
            }
        }
    }
}
