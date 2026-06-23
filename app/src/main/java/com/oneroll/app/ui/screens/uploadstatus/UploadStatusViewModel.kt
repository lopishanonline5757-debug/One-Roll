package com.oneroll.app.ui.screens.uploadstatus

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.oneroll.app.data.model.UploadQueueItem
import com.oneroll.app.data.repository.UploadQueueRepository
import com.oneroll.app.data.worker.UploadSyncWorker
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class UploadStatusViewModel @Inject constructor(
    private val uploadQueueRepository: UploadQueueRepository
) : ViewModel() {

    val items: StateFlow<List<UploadQueueItem>> = uploadQueueRepository.allItems()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun retry(queueId: String) {
        viewModelScope.launch {
            uploadQueueRepository.retry(queueId)
        }
    }

    fun triggerSync(context: Context) {
        UploadSyncWorker.enqueue(context)
    }
}
