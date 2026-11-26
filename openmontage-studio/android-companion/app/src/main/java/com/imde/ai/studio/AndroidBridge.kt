package com.imde.ai.studio

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import android.util.Log
import android.webkit.JavascriptInterface
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.lang.reflect.Type
import java.util.concurrent.ConcurrentHashMap

class AndroidBridge {

    companion object {
        private const val TAG = "AndroidBridge"
    }

    private val gson = Gson()
    private val coroutineScope = CoroutineScope(Dispatchers.IO)
    private val loadedModels = ConcurrentHashMap<String, LoadedModel>()
    private var modelScanner: ModelScanner? = null
    private var inferenceEngine: InferenceEngine? = null

    init {
        modelScanner = ModelScanner()
        inferenceEngine = InferenceEngine()
    }

    // ========== Device Info ==========

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun getDeviceInfo(): String {
        val info = DeviceInfo(
            manufacturer = Build.MANUFACTURER,
            model = Build.MODEL,
            androidVersion = Build.VERSION.RELEASE,
            sdkInt = Build.VERSION.SDK_INT,
            cpuArchitecture = System.getProperty("os.arch"),
            totalMemory = Runtime.getRuntime().maxMemory(),
            availableProcessors = Runtime.getRuntime().availableProcessors(),
            isRooted = checkRootAccess()
        )
        return gson.toJson(info)
    }

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun getBatteryLevel(): Int {
        val intent = IMDEApplication.instance?.registerReceiver(
            null,
            IntentFilter(Intent.ACTION_BATTERY_CHANGED)
        )
        return intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
    }

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun isCharging(): Boolean {
        val intent = IMDEApplication.instance?.registerReceiver(
            null,
            IntentFilter(Intent.ACTION_BATTERY_CHANGED)
        )
        val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
        return status == BatteryManager.BATTERY_STATUS_CHARGING ||
               status == BatteryManager.BATTERY_STATUS_FULL
    }

    private fun checkRootAccess(): Boolean {
        return try {
            Runtime.getRuntime().exec("su -c id").waitFor() == 0
        } catch (e: Exception) {
            false
        }
    }

    // ========== Model Management ==========

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun scanModels(pathsJson: String): String {
        val type = object : TypeToken<List<String>>() {}.type
        val paths = gson.fromJson<List<String>>(pathsJson, type)

        coroutineScope.launch {
            val models = modelScanner?.scan(paths ?: defaultModelPaths())
            // Send results back via WebView callback
            // This would need a callback mechanism
        }

        return gson.toJson(ScanResult(models = emptyList(), success = true))
    }

    private fun defaultModelPaths(): List<String> {
        return listOf(
            "/storage/emulated/0/Models",
            "/storage/emulated/0/Download/Models",
            "/data/local/tmp/models",
            "${IMDEApplication.instance?.filesDir?.absolutePath}/models"
        )
    }

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun loadModel(modelId: String, modelPath: String): String {
        coroutineScope.launch {
            val success = inferenceEngine?.loadModel(modelId, modelPath) ?: false
            if (success) {
                loadedModels[modelId] = LoadedModel(modelId, modelPath, System.currentTimeMillis())
            }
            // Callback to JS would go here
        }
        return gson.toJson(LoadResult(modelId = modelId, success = true))
    }

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun unloadModel(modelId: String): String {
        coroutineScope.launch {
            inferenceEngine?.unloadModel(modelId)
            loadedModels.remove(modelId)
        }
        return gson.toJson(UnloadResult(modelId = modelId, success = true))
    }

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun validateModel(modelId: String): String {
        val model = loadedModels[modelId]
        val exists = model != null && java.io.File(model.path).exists()
        return gson.toJson(ValidateResult(modelId = modelId, valid = exists))
    }

    // ========== Inference ==========

    @JavascriptInterface
    @SuppressLint("JavascriptInterface")
    fun runInference(requestJson: String): String {
        val type = object : TypeToken<InferenceRequest>() {}.type
        val request = gson.fromJson<InferenceRequest>(requestJson, type)

        return coroutineScope.async {
            inferenceEngine?.runInference(request)?.let { result ->
                gson.toJson(result)
            } ?: gson.toJson(InferenceResult(success = false, error = "Inference engine not available"))
        }.await()
    }

    // ========== Data Classes ==========

    data class DeviceInfo(
        val manufacturer: String,
        val model: String,
        val androidVersion: String,
        val sdkInt: Int,
        val cpuArchitecture: String,
        val totalMemory: Long,
        val availableProcessors: Int,
        val isRooted: Boolean
    )

    data class ScanResult(
        val models: List<DiscoveredModel>,
        val success: Boolean,
        val error: String? = null
    )

    data class DiscoveredModel(
        val id: String,
        val name: String,
        val path: String,
        val format: String,
        val size: Long,
        val architecture: String?,
        val quantization: String?
    )

    data class LoadResult(
        val modelId: String,
        val success: Boolean,
        val error: String? = null
    )

    data class UnloadResult(
        val modelId: String,
        val success: Boolean,
        val error: String? = null
    )

    data class ValidateResult(
        val modelId: String,
        val valid: Boolean,
        val error: String? = null
    )

    data class LoadedModel(
        val id: String,
        val path: String,
        val loadedAt: Long
    )

    data class InferenceRequest(
        val modelId: String,
        val taskType: String, // "text", "image", "video", "audio"
        val inputs: Map<String, Any>,
        val parameters: Map<String, Any>
    )

    data class InferenceResult(
        val success: Boolean,
        val output: Any? = null,
        val error: String? = null,
        val metadata: Map<String, Any>? = null
    )
}