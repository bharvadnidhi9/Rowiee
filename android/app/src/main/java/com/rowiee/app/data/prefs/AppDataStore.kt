package com.rowiee.app.data.prefs

import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.editString
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.preferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import android.content.Context
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first

const val THEME_KEY = "theme_key"
const val DAILY_MINUTES_KEY = "daily_minutes_key"
const val LEARNING_STYLE_KEY = "learning_style_key"

class AppDataStore(private val context: Context) {

    private val dataStore = preferencesDataStore(name = "rowiee_preferences")

    suspend fun saveTheme(theme: String) {
        context.dataStore.edit { preferences ->
            preferences[stringPreferencesKey(THEME_KEY)] = theme
        }
    }

    suspend fun saveDailyMinutes(minutes: Int) {
        context.dataStore.edit { preferences ->
            preferences[intPreferencesKey(DAILY_MINUTES_KEY)] = minutes
        }
    }

    suspend fun saveLearningStyle(style: String) {
        context.dataStore.edit { preferences ->
            preferences[stringPreferencesKey(LEARNING_STYLE_KEY)] = style
        }
    }

    suspend fun getTheme(): String {
        return context.dataStore.data.first().getString(THEME_KEY) ?: "dark"
    }

    suspend fun getDailyMinutes(): Int {
        return context.dataStore.data.first().getInt(DAILY_MINUTES_KEY) ?: 120
    }

    suspend fun getLearningStyle(): String {
        return context.dataStore.data.first().getString(LEARNING_STYLE_KEY) ?: "text"
    }
}
