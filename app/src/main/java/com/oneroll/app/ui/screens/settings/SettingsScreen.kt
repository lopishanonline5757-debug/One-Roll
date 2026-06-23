package com.oneroll.app.ui.screens.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.OneRollCard
import com.oneroll.app.ui.components.OneRollScaffold

@Composable
fun SettingsScreen(
    onBack: () -> Unit,
    viewModel: SettingsViewModel = hiltViewModel()
) {
    val darkTheme by viewModel.darkTheme.collectAsState(initial = true)
    OneRollScaffold("Settings", onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            OneRollCard {
                Text("OneRoll", style = MaterialTheme.typography.headlineMedium)
                Text(
                    "One event. One roll. Endless memories.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            OneRollCard {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Column(Modifier.weight(1f)) {
                        Text("Dark theme")
                        Text(
                            "Premium black-and-white look",
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(checked = darkTheme, onCheckedChange = viewModel::setDarkTheme)
                }
            }
            OneRollCard {
                Text("About", style = MaterialTheme.typography.titleLarge)
                Text(
                    "Private disposable camera events for weddings, parties, and gatherings across Sri Lanka and India.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
