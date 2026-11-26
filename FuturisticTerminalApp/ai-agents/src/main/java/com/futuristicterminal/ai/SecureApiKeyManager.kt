package com.futuristicterminal.ai

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKeys
import com.futuristicterminal.shared.Constants
import java.security.KeyStore

class SecureApiKeyManager(private val context: Context) {
    private val prefsName = "secure_api_prefs"
    private val masterKeyAlias = "master_key_alias"
    private val apiKeyPrefKey = "freellmapi_key"
    private val baseUrlPrefKey = "freellmapi_base_url"

    private val encryptedPrefs by lazy {
        val masterKey = MasterKeys.getOrCreate(KeyGenParameterSpec.Builder(
            masterKeyAlias,
            KeyProperties.KEY_ALGORITHM_AES
        ).apply {
            setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            setKeySize(256)
            setUserAuthenticationRequired(false)
        }.build())

        EncryptedSharedPreferences.create(
            prefsName,
            masterKey,
            context,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun saveApiKey(apiKey: String): Boolean {
        return try {
            encryptedPrefs.edit()
                .putString(apiKeyPrefKey, apiKey)
                .apply()
            true
        } catch (e: Exception) {
            false
        }
    }

    fun getApiKey(): String? {
        return try {
            encryptedPrefs.getString(apiKeyPrefKey, null)
        } catch (e: Exception) {
            null
        }
    }

    fun saveBaseUrl(baseUrl: String): Boolean {
        return try {
            encryptedPrefs.edit()
                .putString(baseUrlPrefKey, baseUrl)
                .apply()
            true
        } catch (e: Exception) {
            false
        }
    }

    fun getBaseUrl(): String {
        return try {
            encryptedPrefs.getString(baseUrlPrefKey, Constants.API.BASE_URL)
        } catch (e: Exception) {
            Constants.API.BASE_URL
        }
    }

    fun clearApiKey(): Boolean {
        return try {
            encryptedPrefs.edit()
                .remove(apiKeyPrefKey)
                .apply()
            true
        } catch (e: Exception) {
            false
        }
    }

    fun hasApiKey(): Boolean {
        return try {
            encryptedPrefs.contains(apiKeyPrefKey)
        } catch (e: Exception) {
            false
        }
    }

    // Initialize with default key if not set (for first run)
    fun initializeWithDefaultKey(defaultKey: String): Boolean {
        if (!hasApiKey()) {
            return saveApiKey(defaultKey)
        }
        return true
    }
}