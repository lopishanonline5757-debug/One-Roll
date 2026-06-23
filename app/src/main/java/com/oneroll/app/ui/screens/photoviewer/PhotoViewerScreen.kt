package com.oneroll.app.ui.screens.photoviewer

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import coil.compose.AsyncImage
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollCard
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.utils.displayDate

@Composable
fun PhotoViewerScreen(
    storagePath: String,
    uploaderName: String,
    createdAt: String?,
    onBack: () -> Unit,
    viewModel: PhotoViewerViewModel = hiltViewModel()
) {
    val imageUrl by viewModel.imageUrl.collectAsState()
    val comments by viewModel.comments.collectAsState()
    val likes by viewModel.likes.collectAsState()
    val isLiked by viewModel.isLiked.collectAsState()
    val commentText by viewModel.commentText.collectAsState()

    LaunchedEffect(storagePath) {
        viewModel.resolveUrl(storagePath)
    }

    OneRollScaffold("Photo", onBack) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Full image
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(360.dp)
                        .background(MaterialTheme.colorScheme.surface)
                ) {
                    if (imageUrl != null) {
                        AsyncImage(
                            model = imageUrl,
                            contentDescription = "Full photo",
                            contentScale = ContentScale.Fit,
                            modifier = Modifier.fillMaxSize()
                        )
                    } else {
                        Text(
                            "Loading image...",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.align(Alignment.Center)
                        )
                    }
                }
            }

            // Uploader info + actions
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(uploaderName, fontWeight = FontWeight.SemiBold)
                        Text(
                            createdAt.displayDate(),
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row {
                        TextButton(onClick = { viewModel.toggleLike() }) {
                            Text(
                                if (isLiked) "Unlike" else "Like",
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Text(
                            "${likes.size}",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.align(Alignment.CenterVertically).padding(end = 8.dp)
                        )
                    }
                }
            }

            // Comment input
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = commentText,
                        onValueChange = { viewModel.updateCommentText(it) },
                        label = { Text("Add a comment") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp),
                        singleLine = true
                    )
                    TextButton(
                        onClick = { viewModel.addComment(commentText) },
                        enabled = commentText.isNotBlank()
                    ) {
                        Text("Send")
                    }
                }
            }

            // Comments list
            if (comments.isEmpty()) {
                item {
                    Text(
                        "No comments yet.",
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp)
                    )
                }
            }
            items(comments, key = { it.commentId }) { comment ->
                OneRollCard(modifier = Modifier.padding(horizontal = 20.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(comment.displayName.ifBlank { "Guest" }, fontWeight = FontWeight.SemiBold)
                        Text(
                            comment.createdAt.displayDate(),
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(comment.text)
                }
            }

            // Bottom spacer
            item { Box(modifier = Modifier.height(20.dp)) }
        }
    }
}
