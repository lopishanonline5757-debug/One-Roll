package com.oneroll.app.ui.screens.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollOutlinedButton
import kotlinx.coroutines.launch

@Composable
fun OnboardingScreen(
    onCreate: () -> Unit,
    onJoin: () -> Unit,
    onSkip: () -> Unit,
    viewModel: OnboardingViewModel = hiltViewModel()
) {
    val scope = rememberCoroutineScope()
    Column(
        Modifier.fillMaxSize().padding(28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("OneRoll", style = MaterialTheme.typography.displayLarge)
        Text("One event. One roll. Endless memories.", color = MaterialTheme.colorScheme.secondary)
        Spacer(Modifier.height(26.dp))
        Text(
            "Create a private event, invite guests with a QR code, capture moments, and reveal the album later.",
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center
        )
        Spacer(Modifier.height(34.dp))
        OneRollButton("Create Event") {
            scope.launch {
                viewModel.completeOnboarding()
                onCreate()
            }
        }
        Spacer(Modifier.height(12.dp))
        OneRollOutlinedButton("Join Event") {
            scope.launch {
                viewModel.completeOnboarding()
                onJoin()
            }
        }
        Spacer(Modifier.height(18.dp))
        TextButton(onClick = {
            scope.launch {
                viewModel.completeOnboarding()
                onSkip()
            }
        }) {
            Text("Continue to home")
        }
    }
}
