package com.futuristicterminal.ai

import com.futuristicterminal.shared.Constants
import com.google.gson.Gson
import com.google.gson.GsonBuilder
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.encodeToString
import okhttp3.*
import okhttp3.sse.EventSource
import okhttp3.sse.EventSources
import java.util.concurrent.TimeUnit
import kotlin.uuid.Uuid

// Data models for freellmapi
@Serializable
data class ChatMessage(
    val role: String,
    val content: String,
    val name: String? = null,
)

@Serializable
data class ChatCompletionRequest(
    val model: String,
    val messages: List<ChatMessage>,
    val temperature: Float = Constants.AI.TEMPERATURE,
    val max_tokens: Int = Constants.AI.MAX_TOKENS,
    val stream: Boolean = false,
    val tools: List<Tool>? = null,
    val tool_choice: Any? = null,
)

@Serializable
data class Tool(
    val type: String = "function",
    val function: FunctionDef,
)

@Serializable
data class FunctionDef(
    val name: String,
    val description: String,
    val parameters: Map<String, Any>,
)

@Serializable
data class ChatCompletionResponse(
    val id: String,
    val object: String,
    val created: Long,
    val model: String,
    val choices: List<Choice>,
    val usage: Usage?,
)

@Serializable
data class Choice(
    val index: Int,
    val message: ChatMessage,
    val finish_reason: String?,
    val delta: Delta?,
)

@Serializable
data class Delta(
    val role: String? = null,
    val content: String? = null,
    val tool_calls: List<ToolCall>? = null,
)

@Serializable
data class ToolCall(
    val id: String,
    val type: String = "function",
    val function: FunctionCall,
)

@Serializable
data class FunctionCall(
    val name: String,
    val arguments: String,
)

@Serializable
data class Usage(
    val prompt_tokens: Int,
    val completion_tokens: Int,
    val total_tokens: Int,
)

@Serializable
data class ModelInfo(
    val id: String,
    val object: String = "model",
    val created: Long = System.currentTimeMillis() / 1000,
    val owned_by: String = "freellmapi",
)

@Serializable
data class ModelsResponse(
    val object: String = "list",
    val data: List<ModelInfo>,
)

// Agent types supported by freellmapi
enum class AgentType {
    CODEX("codex"),
    CLAUDE("claude"),
    GPT4("gpt-4"),
    GPT35("gpt-3.5-turbo"),
    LLAMA("llama"),
    MISTRAL("mistral"),
    CUSTOM("custom");

    val apiName: String
    constructor(apiName: String) { this.apiName = apiName }
}

class FreeLLMAPIClient private constructor(
    private val apiKey: String,
    private val baseUrl: String = Constants.API.BASE_URL,
) {
    private val client = OkHttpClient.Builder()
        .connectTimeout(Constants.API.TIMEOUT_SECONDS, TimeUnit.SECONDS)
        .readTimeout(Constants.API.STREAM_TIMEOUT_SECONDS, TimeUnit.SECONDS)
        .writeTimeout(Constants.API.TIMEOUT_SECONDS, TimeUnit.SECONDS)
        .addInterceptor { chain ->
            val request = chain.request().newBuilder()
                .addHeader("Authorization", "Bearer $apiKey")
                .addHeader("Content-Type", "application/json")
                .addHeader("User-Agent", "FuturisticTerminal/1.0")
                .build()
            chain.proceed(request)
        }
        .build()

    private val gson = GsonBuilder().create()
    private val json = Json { ignoreUnknownKeys = true }

    companion object {
        private var INSTANCE: FreeLLMAPIClient? = null

        fun initialize(apiKey: String, baseUrl: String = Constants.API.BASE_URL): FreeLLMAPIClient {
            INSTANCE = FreeLLMAPIClient(apiKey, baseUrl)
            return INSTANCE!!
        }

        fun getInstance(): FreeLLMAPIClient? = INSTANCE

        fun destroyInstance() {
            INSTANCE = null
        }
    }

    // Non-streaming completion
    suspend fun complete(request: ChatCompletionRequest): Result<ChatCompletionResponse> {
        return try {
            val jsonBody = json.encodeToString(request)
            val body = RequestBody.create(jsonBody, MediaType.get("application/json"))
            val httpRequest = Request.Builder()
                .url("$baseUrl/v1/chat/completions")
                .post(body)
                .build()

            client.newCall(httpRequest).execute().use { response ->
                val responseBody = response.body?.string() ?: ""
                if (response.isSuccessful) {
                    Result.success(json.decodeFromString(responseBody))
                } else {
                    Result.failure(Exception("API Error: ${response.code} - $responseBody"))
                }
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Streaming completion
    fun streamComplete(
        request: ChatCompletionRequest,
        onChunk: (String) -> Unit,
        onComplete: (Result<ChatCompletionResponse>) -> Unit,
    ): Job {
        return CoroutineScope(Dispatchers.IO).launch {
            val streamingRequest = request.copy(stream = true)
            val jsonBody = json.encodeToString(streamingRequest)
            val body = RequestBody.create(jsonBody, MediaType.get("application/json"))
            val httpRequest = Request.Builder()
                .url("$baseUrl/v1/chat/completions")
                .post(body)
                .build()

            val eventSource = EventSources.createFactory(client).newEventSource(httpRequest, object : EventSourceListener() {
                private val buffer = StringBuilder()
                private var fullResponse: ChatCompletionResponse? = null
                private var currentMessage = ChatMessage("assistant", "")
                private var finishReason: String? = null

                override fun onEvent(eventSource: EventSource, id: String?, type: String?, data: String?) {
                    if (data == "[DONE]") {
                        val finalResponse = ChatCompletionResponse(
                            id = "chatcmpl-${Uuid.random()}",
                            object = "chat.completion",
                            created = System.currentTimeMillis() / 1000,
                            model = request.model,
                            choices = listOf(Choice(
                                index = 0,
                                message = currentMessage,
                                finish_reason = finishReason,
                                delta = null
                            )),
                            usage = null
                        )
                        onComplete(Result.success(finalResponse))
                        eventSource.cancel()
                        return
                    }

                    data?.let {
                        try {
                            val chunk = json.decodeFromString<ChatCompletionResponse>(it)
                            chunk.choices.firstOrNull()?.let { choice ->
                                choice.delta?.content?.let { content ->
                                    currentMessage = currentMessage.copy(content = currentMessage.content + content)
                                    onChunk(content)
                                }
                                choice.finish_reason?.let { finishReason = it }
                            }
                        } catch (e: Exception) {
                            // Ignore parsing errors for partial chunks
                        }
                    }
                }

                override fun onFailure(eventSource: EventSource, t: Throwable, response: Response?) {
                    onComplete(Result.failure(t))
                }
            })
        }
    }

    // Get available models
    suspend fun getModels(): Result<ModelsResponse> {
        return try {
            val request = Request.Builder()
                .url("$baseUrl/v1/models")
                .get()
                .build()

            client.newCall(request).execute().use { response ->
                val responseBody = response.body?.string() ?: ""
                if (response.isSuccessful) {
                    Result.success(json.decodeFromString(responseBody))
                } else {
                    Result.failure(Exception("API Error: ${response.code} - $responseBody"))
                }
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Codex-specific methods
    suspend fun codexComplete(
        prompt: String,
        model: String = "codex",
        temperature: Float = 0.2f,
        maxTokens: Int = 4096,
    ): Result<ChatCompletionResponse> {
        val request = ChatCompletionRequest(
            model = model,
            messages = listOf(ChatMessage("user", prompt)),
            temperature = temperature,
            max_tokens = maxTokens,
        )
        return complete(request)
    }

    fun codexStream(
        prompt: String,
        model: String = "codex",
        temperature: Float = 0.2f,
        maxTokens: Int = 4096,
        onChunk: (String) -> Unit,
        onComplete: (Result<ChatCompletionResponse>) -> Unit,
    ): Job {
        val request = ChatCompletionRequest(
            model = model,
            messages = listOf(ChatMessage("user", prompt)),
            temperature = temperature,
            max_tokens = maxTokens,
        )
        return streamComplete(request, onChunk, onComplete)
    }

    // Claude-specific methods
    suspend fun claudeComplete(
        prompt: String,
        model: String = "claude-3-5-sonnet",
        temperature: Float = 0.7f,
        maxTokens: Int = 8192,
        systemPrompt: String? = null,
    ): Result<ChatCompletionResponse> {
        val messages = mutableListOf<ChatMessage>()
        systemPrompt?.let { messages.add(ChatMessage("system", it)) }
        messages.add(ChatMessage("user", prompt))

        val request = ChatCompletionRequest(
            model = model,
            messages = messages,
            temperature = temperature,
            max_tokens = maxTokens,
        )
        return complete(request)
    }

    fun claudeStream(
        prompt: String,
        model: String = "claude-3-5-sonnet",
        temperature: Float = 0.7f,
        maxTokens: Int = 8192,
        systemPrompt: String? = null,
        onChunk: (String) -> Unit,
        onComplete: (Result<ChatCompletionResponse>) -> Unit,
    ): Job {
        val messages = mutableListOf<ChatMessage>()
        systemPrompt?.let { messages.add(ChatMessage("system", it)) }
        messages.add(ChatMessage("user", prompt))

        val request = ChatCompletionRequest(
            model = model,
            messages = messages,
            temperature = temperature,
            max_tokens = maxTokens,
        )
        return streamComplete(request, onChunk, onComplete)
    }

    // Generic agent completion
    suspend fun agentComplete(
        agent: AgentType,
        prompt: String,
        model: String? = null,
        temperature: Float = 0.7f,
        maxTokens: Int = 8192,
        systemPrompt: String? = null,
    ): Result<ChatCompletionResponse> {
        val messages = mutableListOf<ChatMessage>()
        systemPrompt?.let { messages.add(ChatMessage("system", it)) }
        messages.add(ChatMessage("user", prompt))

        val request = ChatCompletionRequest(
            model = model ?: agent.apiName,
            messages = messages,
            temperature = temperature,
            max_tokens = maxTokens,
        )
        return complete(request)
    }

    fun agentStream(
        agent: AgentType,
        prompt: String,
        model: String? = null,
        temperature: Float = 0.7f,
        maxTokens: Int = 8192,
        systemPrompt: String? = null,
        onChunk: (String) -> Unit,
        onComplete: (Result<ChatCompletionResponse>) -> Unit,
    ): Job {
        val messages = mutableListOf<ChatMessage>()
        systemPrompt?.let { messages.add(ChatMessage("system", it)) }
        messages.add(ChatMessage("user", prompt))

        val request = ChatCompletionRequest(
            model = model ?: agent.apiName,
            messages = messages,
            temperature = temperature,
            max_tokens = maxTokens,
        )
        return streamComplete(request, onChunk, onComplete)
    }

    fun shutdown() {
        client.dispatcher().executorService?.shutdown()
        client.connectionPool().evictAll()
    }
}

// Result wrapper for Kotlin
sealed class Result<out T> {
    data class Success<out T>(val value: T) : Result<T>()
    data class Failure(val exception: Throwable) : Result<Nothing>()

    companion object {
        fun <T> success(value: T): Result<T> = Success(value)
        fun <T> failure(exception: Throwable): Result<T> = Failure(exception)
    }

    fun onSuccess(action: (T) -> Unit): Result<T> {
        if (this is Success) action(value)
        return this
    }

    fun onFailure(action: (Throwable) -> Unit): Result<T> {
        if (this is Failure) action(exception)
        return this
    }

    fun <R> map(transform: (T) -> R): Result<R> = when (this) {
        is Success -> Success(transform(value))
        is Failure -> this
    }

    fun <R> flatMap(transform: (T) -> Result<R>): Result<R> = when (this) {
        is Success -> transform(value)
        is Failure -> this
    }

    val isSuccess: Boolean get() = this is Success
    val isFailure: Boolean get() = this is Failure

    val valueOrNull: T? get() = if (this is Success) value else null
    val exceptionOrNull: Throwable? get() = if (this is Failure) exception else null
}