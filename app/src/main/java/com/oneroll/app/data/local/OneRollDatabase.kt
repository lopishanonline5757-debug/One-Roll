package com.oneroll.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(entities = [UploadQueueEntity::class], version = 1, exportSchema = false)
abstract class OneRollDatabase : RoomDatabase() {
    abstract fun uploadQueueDao(): UploadQueueDao

    companion object {
        @Volatile
        private var instance: OneRollDatabase? = null

        fun getInstance(context: Context): OneRollDatabase {
            return instance ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    OneRollDatabase::class.java,
                    "oneroll.db"
                ).build().also { instance = it }
            }
        }
    }
}
