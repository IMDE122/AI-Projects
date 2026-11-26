package com.futuristicterminal.app.di

import android.content.Context
import com.futuristicterminal.ai.FreeLLMAPIClient
import com.futuristicterminal.ai.SecureApiKeyManager
import com.futuristicterminal.plugin.PluginManager
import com.futuristicterminal.shared.Constants
import com.futuristicterminal.terminal.PTYManager
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides
    @Singleton
    fun provideSecureApiKeyManager(@dagger.hilt.android.qualifiers.ApplicationContext context: Context): SecureApiKeyManager {
        return SecureApiKeyManager(context)
    }

    @Provides
    @Singleton
    fun provideFreeLLMClient(
        secureApiKeyManager: SecureApiKeyManager,
    ): FreeLLMAPIClient {
        val apiKey = secureApiKeyManager.getApiKey() ?:
            "freellmapi-69aefe1e9a735f460d688b8cea6501444b2517a7b87a5db7"
        val baseUrl = secureApiKeyManager.getBaseUrl()

        // Initialize with default key if not set
        secureApiKeyManager.initializeWithDefaultKey(apiKey)

        return FreeLLMAPIClient.initialize(apiKey, baseUrl)
    }

    @Provides
    @Singleton
    fun providePTYManager(): PTYManager {
        return PTYManager.getInstance()
    }

    @Provides
    @Singleton
    fun providePluginManager(@dagger.hilt.android.qualifiers.ApplicationContext context: Context): PluginManager {
        return PluginManager(context.getDir("plugins", Context.MODE_PRIVATE))
    }
}