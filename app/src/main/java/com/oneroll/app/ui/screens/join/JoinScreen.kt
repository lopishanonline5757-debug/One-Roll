package com.oneroll.app.ui.screens.join

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.components.OneRollButton
import com.oneroll.app.ui.components.OneRollOutlinedButton
import com.oneroll.app.ui.components.OneRollScaffold
import com.oneroll.app.ui.components.OneRollTextField
import com.oneroll.app.utils.ResultState

@Composable
fun JoinScreen(
    initialCode: String?,
    onBack: () -> Unit,
    onJoined: (String) -> Unit,
    onScanQr: () -> Unit,
    viewModel: JoinViewModel = hiltViewModel()
) {
    val code by viewModel.code.collectAsState()
    val state by viewModel.state.collectAsState()
    LaunchedEffect(initialCode) {
        if (!initialCode.isNullOrBlank()) {
            viewModel.code.value = initialCode
            viewModel.join(initialCode)
        }
    }
    LaunchedEffect(state) {
        val success = state as? ResultState.Success
        if (success != null) onJoined(success.data.eventId)
    }
    OneRollScaffold("Join Event", onBack) {
        Column(Modifier.fillMaxSize().padding(it).padding(20.dp), verticalArrangement = Arrangement.Center) {
            Text("Enter invite code", style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(18.dp))
            OneRollTextField(code, { viewModel.code.value = it.uppercase() }, "Invite code")
            Spacer(Modifier.height(14.dp))
            OneRollButton("Join Event", { viewModel.join() }, enabled = state !is ResultState.Loading)
            Spacer(Modifier.height(10.dp))
            OneRollOutlinedButton("Scan QR code", onScanQr)
            val error = state as? ResultState.Error
            if (error != null) {
                Spacer(Modifier.height(12.dp))
                Text(error.message, color = MaterialTheme.colorScheme.error)
            }
        }
    }
}
