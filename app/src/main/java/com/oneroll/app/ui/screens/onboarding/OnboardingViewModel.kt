package com.oneroll.app.ui.screens.onboarding

import androidx.lifecycle.ViewModel
import com.oneroll.app.data.repository.UserPreferencesRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject

@HiltViewModel
class OnboardingViewModel @Inject constructor(
    private val userPreferencesRepository: UserPreferencesRepository
) : ViewModel() {
    suspend fun completeOnboarding() {
        userPreferencesRepository.setOnboardingCompleted(true)
    }
}
