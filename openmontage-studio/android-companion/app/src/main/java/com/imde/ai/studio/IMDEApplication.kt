package com.imde.ai.studio

import android.app.Application
import android.content.Context
import android.util.Log
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.Dispatchers

class IMDEApplication : Application() {

    companion object {
        private const val TAG = "IMDEApplication"
    }

    // Coroutine scope for app-wide operations
    val coroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    // Singleton instance
    private var instance: IMDEApplication? = null
        @Suppress("UNUSED_PROPERTY")
        get() = instance

    override fun onCreate() {
        super.onCreate()
        instance = this

        Log.d(TAG, "IMDE AI Studio Android Companion started")

        // Initialize native libraries
        initNativeLibraries()

        // Start bridge service
        startBridgeService()
    }

    override fun onTerminate() {
        super.onTerminate()
        coroutineScope.cancel()
        Log.d(TAG, "IMDE AI Studio Android Companion terminated")
    }

    private fun initNativeLibraries() {
        try {
            // Load llama.cpp native library
            System.loadLibrary("llama")
            Log.d(TAG, "llama.cpp native library loaded")
        } catch (e: UnsatisfiedLinkError) {
            Log.w(TAG, "llama.cpp native library not found: ${e.message}")
        }

        try {
            // Load ONNX Runtime native library
            System.loadLibrary("onnxruntime")
            Log.d(TAG, "ONNX Runtime native library loaded")
        } catch (e: UnsatisfiedLinkError) {
            Log.w(TAG, "ONNX Runtime native library not found: ${e.message}")
        }
    }

    private fun startBridgeService() {
        val intent = Intent(this, BridgeService::class.java)
        ContextCompat.startForegroundService(this, intent)
    }
}