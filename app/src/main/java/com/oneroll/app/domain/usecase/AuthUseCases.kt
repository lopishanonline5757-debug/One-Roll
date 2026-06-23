package com.oneroll.app.domain.usecase

import com.oneroll.app.data.repository.AuthRepository
import javax.inject.Inject

class EnsureAnonymousUserUseCase @Inject constructor(
    private val authRepository: AuthRepository
) {
    suspend operator fun invoke(): String = authRepository.ensureAnonymousUser()
}
