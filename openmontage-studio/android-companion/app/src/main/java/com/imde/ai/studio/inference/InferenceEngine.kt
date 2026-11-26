package com.imde.ai.studio.inference

import android.util.Log
import com.google.gson.Gson
import com.imde.ai.studio.AndroidBridge
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.util.concurrent.ConcurrentHashMap

class InferenceEngine {

    companion object {
        private const val TAG = "InferenceEngine"
    }

    private val loadedModels = ConcurrentHashMap<String, ModelInstance>()
    private val gson = Gson()

    // llama.cpp native methods
    external fun llamaInit(modelPath: String, nCtx: Int, nThreads: Int): Long
    external fun llamaTokenize(contextPtr: Long, text: String): IntArray
    external fun llamaGenerate(contextPtr: Long, tokens: IntArray, nPredict: Int, temp: Float, topP: Float): String
    external fun llamaFree(contextPtr: Long)

    // ONNX Runtime methods
    external fun onnxCreateSession(modelPath: String, providers: Array<String>): Long
    external fun onnxRun(sessionPtr: Long, inputs: Map<String, FloatArray>): Map<String, FloatArray>
    external fun onnxFree(sessionPtr: Long)

    init {
        // Load native libraries
        try {
            System.loadLibrary("inference_engine")
        } catch (e: UnsatisfiedLinkError) {
            Log.w(TAG, "Inference engine native library not found: ${e.message}")
        }
    }

    fun loadModel(modelId: String, modelPath: String): Boolean {
        return try {
            val file = File(modelPath)
            if (!file.exists()) {
                Log.e(TAG, "Model file not found: $modelPath")
                return false
            }

            val format = detectFormat(modelPath)
            val instance = when (format) {
                "gguf" -> loadGGUF(modelId, modelPath)
                "onnx" -> loadONNX(modelId, modelPath)
                else -> {
                    Log.e(TAG, "Unsupported model format: $format")
                    return false
                }
            }

            if (instance != null) {
                loadedModels[modelId] = instance
                Log.d(TAG, "Model loaded: $modelId ($format)")
                true
            } else {
                false
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to load model: ${e.message}")
            false
        }
    }

    private fun detectFormat(modelPath: String): String {
        return when {
            modelPath.endsWith(".gguf") -> "gguf"
            modelPath.endsWith(".onnx") -> "onnx"
            modelPath.endsWith(".bin") -> "gguf"
            else -> "unknown"
        }
    }

    private fun loadGGUF(modelId: String, modelPath: String): ModelInstance? {
        // Use llama.cpp for GGUF models
        val contextPtr = llamaInit(modelPath, 2048, Runtime.getRuntime().availableProcessors())
        return if (contextPtr > 0) {
            ModelInstance(modelId, "gguf", modelPath, contextPtr, System.currentTimeMillis())
        } else {
            null
        }
    }

    private fun loadONNX(modelId: String, modelPath: String): ModelInstance? {
        // Use ONNX Runtime for ONNX models
        val sessionPtr = onnxCreateSession(modelPath, arrayOf("CPUExecutionProvider"))
        return if (sessionPtr > 0) {
            ModelInstance(modelId, "onnx", modelPath, sessionPtr, System.currentTimeMillis())
        } else {
            null
        }
    }

    fun unloadModel(modelId: String) {
        loadedModels.remove(modelId)?.let { instance ->
            when (instance.format) {
                "gguf" -> llamaFree(instance.handle)
                "onnx" -> onnxFree(instance.handle)
            }
            Log.d(TAG, "Model unloaded: $modelId")
        }
    }

    suspend fun runInference(request: AndroidBridge.InferenceRequest): AndroidBridge.InferenceResult {
        return withContext(Dispatchers.IO) {
            val modelInstance = loadedModels[request.modelId]
            if (modelInstance == null) {
                return@withContext AndroidBridge.InferenceResult(
                    success = false,
                    error = "Model not loaded: ${request.modelId}"
                )
            }

            try {
                val result = when (modelInstance.format) {
                    "gguf" -> runGGUFInference(modelInstance, request)
                    "onnx" -> runONNXInference(modelInstance, request)
                    else -> AndroidBridge.InferenceResult(
                        success = false,
                        error = "Unsupported format: ${modelInstance.format}"
                    )
                }
                result
            } catch (e: Exception) {
                Log.e(TAG, "Inference failed: ${e.message}")
                AndroidBridge.InferenceResult(success = false, error = e.message)
            }
        }
    }

    private fun runGGUFInference(instance: ModelInstance, request: AndroidBridge.InferenceRequest): AndroidBridge.InferenceResult {
        // Text generation with llama.cpp
        if (request.taskType == "text") {
            val prompt = request.inputs["prompt"] as? String ?: ""
            val tokens = llamaTokenize(instance.handle, prompt)
            val nPredict = (request.parameters["max_tokens"] as? Int) ?: 256
            val temp = (request.parameters["temperature"] as? Float) ?: 0.7f
            val topP = (request.parameters["top_p"] as? Float) ?: 0.9f

            val output = llamaGenerate(instance.handle, tokens, nPredict, temp, topP)

            return AndroidBridge.InferenceResult(
                success = true,
                output = output,
                metadata = mapOf("tokens" to nPredict, "model" to instance.id)
            )
        }

        return AndroidBridge.InferenceResult(
            success = false,
            error = "Unsupported task type for GGUF: ${request.taskType}"
        )
    }

    private fun runONNXInference(instance: ModelInstance, request: AndroidBridge.InferenceRequest): AndroidBridge.InferenceResult {
        // ONNX inference - convert inputs to FloatArray
        val inputs = mutableMapOf<String, FloatArray>()
        request.inputs.forEach { (key, value) ->
            when (value) {
                is Float -> inputs[key] = floatArrayOf(value)
                is Double -> inputs[key] = floatArrayOf(value.toFloat())
                is Int -> inputs[key] = floatArrayOf(value.toFloat())
                is FloatArray -> inputs[key] = value
                is List<*> -> inputs[key] = value.map { it as Float }.toFloatArray()
                else -> Log.w(TAG, "Unsupported input type for $key: ${value::class.java}")
            }
        }

        val outputs = onnxRun(instance.handle, inputs)

        return AndroidBridge.InferenceResult(
            success = true,
            output = outputs,
            metadata = mapOf("model" to instance.id, "outputs" to outputs.keys)
        )
    }

    data class ModelInstance(
        val id: String,
        val format: String,
        val path: String,
        val handle: Long,
        val loadedAt: Long
    )
}