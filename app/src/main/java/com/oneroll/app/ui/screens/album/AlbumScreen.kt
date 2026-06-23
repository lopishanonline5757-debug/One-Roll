package com.oneroll.app.ui.screens.album

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import coil.compose.AsyncImage
import com.oneroll.app.ui.components.LockedAlbumCard
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.screens.dashboard.EventViewModel

@Composable
fun AlbumScreen(
    onBack: () -> Unit,
    onOpenPhoto: (eventId: String, photoId: String, storagePath: String, uploaderName: String, createdAt: String?) -> Unit,
    eventViewModel: EventViewModel = hiltViewModel(),
    albumViewModel: AlbumViewModel = hiltViewModel()
) {
    val state by eventViewModel.uiState.collectAsState()
    val urls by albumViewModel.urls.collectAsState()
    val event = state.event

    OneRollScaffold("Album", onBack) { padding ->
        if (event == null) {
            Text("Loading album", modifier = Modifier.padding(padding))
            return@OneRollScaffold
        }

        if (!event.isRevealed || (!state.isHost && !event.allowGuestView)) {
            androidx.compose.foundation.layout.Column(
                Modifier.fillMaxSize().padding(padding),
                verticalArrangement = Arrangement.Center
            ) {
                LockedAlbumCard(event)
            }
            return@OneRollScaffold
        }

        LazyVerticalGrid(
            columns = GridCells.Adaptive(120.dp),
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(10.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(state.photos, key = { photo -> photo.photoId }) { photo ->
                albumViewModel.resolve(photo.photoId, photo.storagePath)
                AsyncImage(
                    model = urls[photo.photoId],
                    contentDescription = "OneRoll photo",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .aspectRatio(1f)
                        .clickable {
                            onOpenPhoto(
                                event.eventId,
                                photo.photoId,
                                photo.storagePath,
                                photo.uploaderName,
                                photo.createdAt
                            )
                        }
                )
            }
        }
    }
}
