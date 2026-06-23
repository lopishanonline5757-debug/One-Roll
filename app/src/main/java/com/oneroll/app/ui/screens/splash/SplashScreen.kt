package com.oneroll.app.ui.screens.splash

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.ErrorView
import com.oneroll.app.ui.components.LoadingView
import com.oneroll.app.utils.ResultState

@Composable
fun SplashScreen(
    onReady: (showOnboarding: Boolean) -> Unit,
    viewModel: SplashViewModel = hiltViewModel()
) {
    val state by viewModel.state.collectAsState()
    LaunchedEffect(state) {
        val success = state as? ResultState.Success ?: return@LaunchedEffect
        onReady(success.data.showOnboarding)
    }
    when (val value = state) {
        is ResultState.Error -> ErrorView(value.message)
        ResultState.Loading, ResultState.Idle -> Column(
            Modifier.fillMaxSize().padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text("OneRoll", style = MaterialTheme.typography.displayLarge)
            Text(
                "One event. One roll. Endless memories.",
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center
            )
            LoadingView("Preparing your roll")
        }
        is ResultState.Success -> Unit
    }
}
