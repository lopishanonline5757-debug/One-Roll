package com.oneroll.app.ui.screens.splash

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.repository.AuthRepository
import com.oneroll.app.data.repository.UserPreferencesRepository
import com.oneroll.app.utils.ResultState
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import javax.inject.Inject

data class SplashDestination(
    val userId: String,
    val showOnboarding: Boolean
)

@HiltViewModel
class SplashViewModel @Inject constructor(
    private val authRepository: AuthRepository,
    private val userPreferencesRepository: UserPreferencesRepository
) : ViewModel() {
    private val _state = MutableStateFlow<ResultState<SplashDestination>>(ResultState.Loading)
    val state: StateFlow<ResultState<SplashDestination>> = _state

    init {
        viewModelScope.launch {
            runCatching {
                val uid = authRepository.ensureAnonymousUser()
                val onboardingDone = userPreferencesRepository.onboardingCompleted.first()
                SplashDestination(uid, showOnboarding = !onboardingDone)
            }.onSuccess { _state.value = ResultState.Success(it) }
                .onFailure { _state.value = ResultState.Error(it.message ?: "Could not sign in", it) }
        }
    }
}
