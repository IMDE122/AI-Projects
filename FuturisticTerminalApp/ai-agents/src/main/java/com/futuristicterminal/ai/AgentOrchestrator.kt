package com.futuristicterminal.ai

import com.futuristicterminal.shared.Constants
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.serialization.json.Json
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger
import kotlin.uuid.Uuid

// Agent task types
sealed class AgentTask {
    data class Completion(
        val id: String = Uuid.random().toString(),
        val agent: AgentType,
        val prompt: String,
        val model: String? = null,
        val temperature: Float = 0.7f,
        val maxTokens: Int = Constants.AI.MAX_TOKENS,
        val systemPrompt: String? = null,
        val context: Map<String, String> = emptyMap(),
    ) : AgentTask()

    data class Stream(
        val id: String = Uuid.random().toString(),
        val agent: AgentType,
        val prompt: String,
        val model: String? = null,
        val temperature: Float = 0.7f,
        val maxTokens: Int = Constants.AI.MAX_TOKENS,
        val systemPrompt: String? = null,
        val onChunk: (String) -> Unit,
        val onComplete: (Result<ChatCompletionResponse>) -> Unit,
    ) : AgentTask()

    data class Workflow(
        val id: String = Uuid.random().toString(),
        val name: String,
        val steps: List<WorkflowStep>,
        val onStepComplete: (String, Result<ChatCompletionResponse>) -> Unit,
        val onComplete: (Result<List<ChatCompletionResponse>>) -> Unit,
    ) : AgentTask()
}

@Serializable
data class WorkflowStep(
    val id: String,
    val agent: AgentType,
    val prompt: String,
    val model: String? = null,
    val dependsOn: List<String> = emptyList(),
    val temperature: Float = 0.7f,
    val maxTokens: Int = Constants.AI.MAX_TOKENS,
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
)

@Serializable
data class ChatMessage(
    val role: String,
    val content: String,
)

@Serializable
data class Usage(
    val prompt_tokens: Int,
    val completion_tokens: Int,
    val total_tokens: Int,
)

// Agent status
data class AgentStatus(
    val agent: AgentType,
    val isBusy: Boolean,
    val currentTaskId: String? = null,
    val queuedTasks: Int = 0,
    val completedTasks: Int = 0,
    val failedTasks: Int = 0,
    val lastActivity: Long = System.currentTimeMillis(),
)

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

class AgentOrchestrator(
    private val freeLLMClient: FreeLLMAPIClient,
) {
    private val taskQueue = Channel<AgentTask>(Channel.UNLIMITED)
    private val agentStatuses = ConcurrentHashMap<AgentType, AgentStatus>()
    private val activeTasks = ConcurrentHashMap<String, AgentTask>()
    private val completedTasks = ConcurrentHashMap<String, Result<ChatCompletionResponse>>()
    private val workerJobs = mutableMapOf<AgentType, Job>()
    private val maxParallelAgents = Constants.WORKFLOW.MAX_PARALLEL_AGENTS
    private val semaphore = Semaphore(maxParallelAgents)
    private val taskCounter = AtomicInteger(0)
    private var _isRunning = false

    // State flows for UI
    private val _agentStatusesFlow = MutableStateFlow(Map<AgentType, AgentStatus>())
    val agentStatusesFlow = _agentStatusesFlow.asStateFlow()

    private val _queueSizeFlow = MutableStateFlow(0)
    val queueSizeFlow = _queueSizeFlow.asStateFlow()

    init {
        AgentType.values().forEach { agent ->
            agentStatuses[agent] = AgentStatus(agent = agent, isBusy = false)
        }
        updateStatusFlow()
    }

    fun start() {
        if (_isRunning) return
        _isRunning = true

        // Start worker coroutines for each agent type
        AgentType.values().forEach { agent ->
            workerJobs[agent] = CoroutineScope(Dispatchers.IO).launch {
                workerLoop(agent)
            }
        }

        // Start queue monitor
        CoroutineScope(Dispatchers.Default).launch {
            queueMonitorLoop()
        }
    }

    fun stop() {
        _isRunning = false
        taskQueue.close()
        workerJobs.values.forEach { it.cancel() }
        workerJobs.clear()
    }

    private fun workerLoop(agent: AgentType) {
        while (_isRunning) {
            val task = taskQueue.receiveOrNull()
            if (task == null) break

            if (task is AgentTask.Completion && task.agent == agent) {
                executeCompletionTask(task)
            } else if (task is AgentTask.Stream && task.agent == agent) {
                executeStreamTask(task)
            } else if (task is AgentTask.Workflow) {
                executeWorkflowTask(task)
            } else {
                // Re-queue for correct agent
                taskQueue.send(task)
            }
        }
    }

    private fun queueMonitorLoop() {
        while (_isRunning) {
            _queueSizeFlow.value = taskQueue.size
            delay(100)
        }
    }

    private fun executeCompletionTask(task: AgentTask.Completion) {
        updateAgentStatus(task.agent) { it.copy(isBusy = true, currentTaskId = task.id) }
        activeTasks[task.id] = task

        CoroutineScope(Dispatchers.IO).launch {
            val result = freeLLMClient.agentComplete(
                agent = task.agent,
                prompt = task.prompt,
                model = task.model,
                temperature = task.temperature,
                maxTokens = task.maxTokens,
                systemPrompt = task.systemPrompt,
            )

            completedTasks[task.id] = result
            activeTasks.remove(task.id)

            updateAgentStatus(task.agent) { status ->
                status.copy(
                    isBusy = false,
                    currentTaskId = null,
                    completedTasks = status.completedTasks + (if (result.isSuccess) 1 else 0),
                    failedTasks = status.failedTasks + (if (result.isFailure) 1 else 0),
                    lastActivity = System.currentTimeMillis(),
                )
            }
        }
    }

    private fun executeStreamTask(task: AgentTask.Stream) {
        updateAgentStatus(task.agent) { it.copy(isBusy = true, currentTaskId = task.id) }
        activeTasks[task.id] = task

        freeLLMClient.agentStream(
            agent = task.agent,
            prompt = task.prompt,
            model = task.model,
            temperature = task.temperature,
            maxTokens = task.maxTokens,
            systemPrompt = task.systemPrompt,
            onChunk = task.onChunk,
            onComplete = { result ->
                completedTasks[task.id] = result
                activeTasks.remove(task.id)
                task.onComplete(result)

                updateAgentStatus(task.agent) { status ->
                    status.copy(
                        isBusy = false,
                        currentTaskId = null,
                        completedTasks = status.completedTasks + (if (result.isSuccess) 1 else 0),
                        failedTasks = status.failedTasks + (if (result.isFailure) 1 else 0),
                        lastActivity = System.currentTimeMillis(),
                    )
                }
            }
        )
    }

    private fun executeWorkflowTask(task: AgentTask.Workflow) {
        CoroutineScope(Dispatchers.IO).launch {
            val results = mutableMapOf<String, ChatCompletionResponse>()
            val completedSteps = mutableSetOf<String>()
            val failedSteps = mutableSetOf<String>()

            // Topological sort based on dependencies
            val stepsToExecute = task.steps.sortedBy { it.dependsOn.size }

            for (step in stepsToExecute) {
                // Wait for dependencies
                step.dependsOn.forEach { depId ->
                    while (depId !in completedSteps && depId !in failedSteps && _isRunning) {
                        delay(50)
                    }
                }

                if (!_isRunning) break
                if (step.dependsOn.any { it in failedSteps }) {
                    failedSteps.add(step.id)
                    task.onStepComplete(step.id, Result.failure(Exception("Dependency failed")))
                    continue
                }

                val stepResult = freeLLMClient.agentComplete(
                    agent = step.agent,
                    prompt = step.prompt,
                    model = step.model,
                    temperature = step.temperature,
                    maxTokens = step.maxTokens,
                ).getOrElse { throw it }

                results[step.id] = stepResult
                completedSteps.add(step.id)
                task.onStepComplete(step.id, Result.success(stepResult))
            }

            if (failedSteps.isEmpty()) {
                task.onComplete(Result.success(results.values.toList()))
            } else {
                task.onComplete(Result.failure(Exception("Workflow failed: ${failedSteps.joinToString()}")))
            }
        }
    }

    private fun updateAgentStatus(agent: AgentType, updater: (AgentStatus) -> AgentStatus) {
        val current = agentStatuses[agent] ?: AgentStatus(agent = agent, isBusy = false)
        val updated = updater(current)
        agentStatuses[agent] = updated
        updateStatusFlow()
    }

    private fun updateStatusFlow() {
        _agentStatusesFlow.value = agentStatuses.toMap()
    }

    // Public API
    fun submitCompletion(task: AgentTask.Completion): String {
        taskQueue.send(task)
        return task.id
    }

    fun submitStream(task: AgentTask.Stream): String {
        taskQueue.send(task)
        return task.id
    }

    fun submitWorkflow(task: AgentTask.Workflow): String {
        taskQueue.send(task)
        return task.id
    }

    fun getTaskResult(taskId: String): Result<ChatCompletionResponse>? {
        return completedTasks[taskId]
    }

    fun getAgentStatus(agent: AgentType): AgentStatus {
        return agentStatuses[agent] ?: AgentStatus(agent = agent, isBusy = false)
    }

    fun getAllAgentStatuses(): Map<AgentType, AgentStatus> {
        return agentStatuses.toMap()
    }

    fun getQueueSize(): Int {
        return taskQueue.size
    }

    fun isAgentBusy(agent: AgentType): Boolean {
        return agentStatuses[agent]?.isBusy == true
    }

    fun getActiveTaskCount(): Int {
        return activeTasks.size
    }

    fun cancelTask(taskId: String): Boolean {
        val task = activeTasks.remove(taskId)
        return task != null
    }

    fun clearCompletedTasks() {
        completedTasks.clear()
    }
}

// Result wrapper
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

    fun getOrElse(onFailure: (Throwable) -> T): T = when (this) {
        is Success -> value
        is Failure -> onFailure(exception)
    }
}