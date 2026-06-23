package com.oneroll.app.ui.screens.payment

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.Payment
import com.oneroll.app.data.model.PaymentProvider
import com.oneroll.app.data.model.PlanType
import com.oneroll.app.data.repository.PaymentRepository
import com.oneroll.app.utils.ResultState
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class PaymentViewModel @Inject constructor(
    savedStateHandle: SavedStateHandle,
    private val paymentRepository: PaymentRepository
) : ViewModel() {
    private val eventId: String = checkNotNull(savedStateHandle["eventId"])
    private val paymentId: String? = savedStateHandle["paymentId"]

    val selectedPlan = MutableStateFlow(PlanType.standard)
    val currency = MutableStateFlow("LKR")

    private val _state = MutableStateFlow<ResultState<Payment>>(ResultState.Idle)
    val state: StateFlow<ResultState<Payment>> = _state

    private val _confirmState = MutableStateFlow<ResultState<Unit>>(ResultState.Idle)
    val confirmState: StateFlow<ResultState<Unit>> = _confirmState

    fun startUpgrade(provider: PaymentProvider) {
        viewModelScope.launch {
            _state.value = ResultState.Loading
            runCatching {
                paymentRepository.startUpgrade(
                    eventId = eventId,
                    planType = selectedPlan.value,
                    provider = provider,
                    currency = currency.value
                )
            }.onSuccess { _state.value = ResultState.Success(it) }
                .onFailure { _state.value = ResultState.Error(it.message ?: "Could not start payment", it) }
        }
    }

    fun simulateSuccess(onSuccess: (String) -> Unit) {
        val id = paymentId ?: (_state.value as? ResultState.Success)?.data?.paymentId ?: return
        viewModelScope.launch {
            _confirmState.value = ResultState.Loading
            runCatching {
                paymentRepository.markPaymentSuccess(id, providerReference = "mvp-success")
            }.onSuccess {
                _confirmState.value = ResultState.Success(Unit)
                onSuccess(eventId)
            }.onFailure {
                _confirmState.value = ResultState.Error(it.message ?: "Could not confirm payment", it)
            }
        }
    }

    fun simulateFailure(onFailed: (String) -> Unit) {
        val id = paymentId ?: (_state.value as? ResultState.Success)?.data?.paymentId ?: return
        viewModelScope.launch {
            _confirmState.value = ResultState.Loading
            runCatching { paymentRepository.markPaymentFailed(id) }
                .onSuccess {
                    _confirmState.value = ResultState.Success(Unit)
                    onFailed(eventId)
                }
                .onFailure {
                    _confirmState.value = ResultState.Error(it.message ?: "Could not update payment", it)
                }
        }
    }
}
