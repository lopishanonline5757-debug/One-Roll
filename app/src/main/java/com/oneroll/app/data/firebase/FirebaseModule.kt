package com.oneroll.app.data.firebase

import android.content.Context
import androidx.room.Room
import androidx.work.WorkManager
import com.google.firebase.auth.FirebaseAuth
import com.oneroll.app.data.local.OneRollDatabase
import com.oneroll.app.data.local.UploadQueueDao
import com.oneroll.app.data.payment.PaymentGateway
import com.oneroll.app.data.payment.UnconfiguredPaymentGateway
import com.oneroll.app.data.repository.UserPreferencesRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object FirebaseModule {

    @Provides
    @Singleton
    fun provideFirebaseAuth(): FirebaseAuth = FirebaseAuth.getInstance()

    @Provides
    @Singleton
    fun provideRoomDatabase(@ApplicationContext context: Context): OneRollDatabase =
        Room.databaseBuilder(
            context.applicationContext,
            OneRollDatabase::class.java,
            "oneroll.db"
        ).build()

    @Provides
    @Singleton
    fun provideUploadQueueDao(db: OneRollDatabase): UploadQueueDao =
        db.uploadQueueDao()

    @Provides
    @Singleton
    fun provideWorkManager(@ApplicationContext context: Context): WorkManager =
        WorkManager.getInstance(context)

    @Provides
    @Singleton
    fun provideUserPreferences(@ApplicationContext context: Context): UserPreferencesRepository =
        UserPreferencesRepository(context)

    @Provides
    @Singleton
    fun providePaymentGateway(): PaymentGateway = UnconfiguredPaymentGateway()
}
