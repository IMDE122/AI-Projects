package com.imde.ai.studio.model

import android.util.Log
import com.google.gson.Gson
import com.imde.ai.studio.AndroidBridge
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder

class ModelScanner {

    companion object {
        private const val TAG = "ModelScanner"
        private const val GGUF_MAGIC = 0x46554747 // "GGUF" in little-endian
    }

    private val gson = Gson()

    suspend fun scan(searchPaths: List<String>): List<AndroidBridge.DiscoveredModel> {
        return withContext(Dispatchers.IO) {
            val models = mutableListOf<AndroidBridge.DiscoveredModel>()

            for (pathStr in searchPaths) {
                val dir = File(pathStr)
                if (dir.exists() && dir.isDirectory) {
                    scanDirectory(dir, models)
                }
            }

            models
        }
    }

    private fun scanDirectory(dir: File, models: MutableList<AndroidBridge.DiscoveredModel>) {
        try {
            val files = dir.listFiles()
            if (files == null) return

            for (file in files) {
                if (file.isDirectory) {
                    scanDirectory(file, models)
                } else if (isModelFile(file)) {
                    val model = analyzeModelFile(file)
                    if (model != null) {
                        models.add(model)
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Error scanning directory ${dir.absolutePath}: ${e.message}")
        }
    }

    private fun isModelFile(file: File): Boolean {
        val name = file.name.lowercase()
        return name.endsWith(".gguf") ||
               name.endsWith(".onnx") ||
               name.endsWith(".bin") ||
               name.endsWith(".safetensors")
    }

    private fun analyzeModelFile(file: File): AndroidBridge.DiscoveredModel? {
        return try {
            val format = when {
                file.name.lowercase().endsWith(".gguf") -> "gguf"
                file.name.lowercase().endsWith(".onnx") -> "onnx"
                file.name.lowercase().endsWith(".safetensors") -> "safetensors"
                else -> "unknown"
            }

            val metadata = when (format) {
                "gguf" -> readGGUFMetadata(file)
                "onnx" -> readONNXMetadata(file)
                else -> null
            }

            val id = "${format}-${file.name.hashCode().toString(16)}"

            AndroidBridge.DiscoveredModel(
                id = id,
                name = metadata?.name ?: file.nameWithoutExtension,
                path = file.absolutePath,
                format = format,
                size = file.length(),
                architecture = metadata?.architecture,
                quantization = metadata?.quantization
            )
        } catch (e: Exception) {
            Log.w(TAG, "Failed to analyze ${file.name}: ${e.message}")
            null
        }
    }

    private fun readGGUFMetadata(file: File): ModelMetadata? {
        return try {
            RandomAccessFile(file, "r").use { raf ->
                // Check magic
                val magic = raf.readInt()
                if (magic != GGUF_MAGIC) {
                    Log.w(TAG, "Not a valid GGUF file: ${file.name}")
                    return null
                }

                // Skip version and tensor/metadata counts
                raf.readInt() // version
                raf.readLong() // tensor count
                val metadataCount = raf.readLong()

                // Read metadata
                val metadata = mutableMapOf<String, Any>()
                repeat(metadataCount.toInt()) {
                    val keyLen = raf.readLong().toInt()
                    val key = String(raf.readBytes(keyLen))
                    val valueType = raf.readInt()

                    val value = when (valueType) {
                        8 -> { // string
                            val len = raf.readLong().toInt()
                            String(raf.readBytes(len))
                        }
                        7 -> { // array of strings
                            val len = raf.readLong().toInt()
                            val arr = mutableListOf<String>()
                            repeat(len) {
                                val strLen = raf.readLong().toInt()
                                arr.add(String(raf.readBytes(strLen)))
                            }
                            arr
                        }
                        else -> {
                            // Skip unsupported types
                            skipValue(raf, valueType)
                            null
                        }
                    }

                    if (value != null) {
                        metadata[key] = value
                    }
                }

                ModelMetadata(
                    name = metadata["general.name"] as? String,
                    architecture = metadata["general.architecture"] as? String,
                    quantization = metadata["general.quantization_version"] as? String,
                    parameterCount = metadata["general.parameter_count"] as? String
                )
            }
        } catch (e: Exception) {
            Log.w(TAG, "Failed to read GGUF metadata: ${e.message}")
            null
        }
    }

    private fun skipValue(raf: RandomAccessFile, valueType: Int) {
        when (valueType) {
            0, 1 -> raf.skipBytes(1) // u8, i8
            2, 3 -> raf.skipBytes(2) // u16, i16
            4, 5 -> raf.skipBytes(4) // u32, i32, f32
            6, 7 -> raf.skipBytes(8) // u64, i64, f64
            8 -> { // string
                val len = raf.readLong().toInt()
                raf.skipBytes(len)
            }
            9 -> { // array
                val len = raf.readLong()
                // Would need to skip based on element type
            }
            else -> {}
        }
    }

    private fun readONNXMetadata(file: File): ModelMetadata? {
        // ONNX metadata reading would require protobuf parsing
        // For now, return basic info
        return ModelMetadata(name = file.nameWithoutExtension)
    }

    data class ModelMetadata(
        val name: String? = null,
        val architecture: String? = null,
        val quantization: String? = null,
        val parameterCount: String? = null
    )
}