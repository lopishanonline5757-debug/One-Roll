package com.oneroll.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.hilt.navigation.compose.hiltViewModel
import com.oneroll.app.ui.navigation.OneRollNavHost
import com.oneroll.app.ui.screens.settings.SettingsViewModel
import com.oneroll.app.ui.theme.OneRollTheme
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val deepLinkCode = intent?.data?.lastPathSegment
        setContent {
            val settingsViewModel: SettingsViewModel = hiltViewModel()
            val darkTheme by settingsViewModel.darkTheme.collectAsState(initial = true)
            OneRollTheme(darkTheme = darkTheme) {
                OneRollNavHost(initialJoinCode = deepLinkCode)
            }
        }
    }
}
