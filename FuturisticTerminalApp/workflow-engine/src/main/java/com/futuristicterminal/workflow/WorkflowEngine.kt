package com.futuristicterminal.workflow

import com.futuristicterminal.ai.AgentOrchestrator
import com.futuristicterminal.ai.AgentTask
import com.futuristicterminal.ai.AgentType
import com.futuristicterminal.ai.ChatCompletionResponse
import com.futuristicterminal.ai.Result
import com.futuristicterminal.shared.Constants
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.concurrent.ConcurrentHashMap
import kotlin.uuid.Uuid

@Serializable
data class WorkflowDefinition(
    val id: String = Uuid.random().toString(),
    val name: String,
    val description: String = "",
    val version: String = "1.0",
    val steps: List<WorkflowStep>,
    val variables: Map<String, String> = emptyMap(),
    val triggers: List<WorkflowTrigger> = emptyList(),
)

@Serializable
data class WorkflowStep(
    val id: String = Uuid.random().toString(),
    val name: String,
    val agent: AgentType,
    val promptTemplate: String,
    val model: String? = null,
    val dependsOn: List<String> = emptyList(),
    val condition: String? = null,
    val temperature: Float = 0.7f,
    val maxTokens: Int = Constants.AI.MAX_TOKENS,
    val retryCount: Int = 0,
    val timeoutMs: Long = Constants.WORKFLOW.DEFAULT_TIMEOUT_MS,
    val outputVariable: String? = null,
)

@Serializable
data class WorkflowTrigger(
    val type: TriggerType,
    val config: Map<String, String> = emptyMap(),
)

enum class TriggerType {
    MANUAL,
    SCHEDULE,
    EVENT,
    WEBHOOK,
}

@Serializable
data class WorkflowExecution(
    val id: String = Uuid.random().toString(),
    val workflowId: String,
    val status: ExecutionStatus = ExecutionStatus.PENDING,
    val startedAt: Long = System.currentTimeMillis(),
    val completedAt: Long? = null,
    val stepResults: Map<String, StepResult> = emptyMap(),
    val variables: Map<String, String> = emptyMap(),
    val error: String? = null,
)

enum class ExecutionStatus {
    PENDING,
    RUNNING,
    COMPLETED,
    FAILED,
    CANCELLED,
}

@Serializable
data class StepResult(
    val stepId: String,
    val status: StepStatus = StepStatus.PENDING,
    val startedAt: Long? = null,
    val completedAt: Long? = null,
    val response: ChatCompletionResponse? = null,
    val error: String? = null,
    val retryCount: Int = 0,
)

enum class StepStatus {
    PENDING,
    RUNNING,
    COMPLETED,
    FAILED,
    SKIPPED,
}

class WorkflowEngine(
    private val agentOrchestrator: AgentOrchestrator,
) {
    private val workflows = ConcurrentHashMap<String, WorkflowDefinition>()
    private val executions = ConcurrentHashMap<String, WorkflowExecution>()
    private val executionJobs = ConcurrentHashMap<String, Job>()
    private val json = Json { ignoreUnknownKeys = true }

    // State flows
    private val _executionsFlow = MutableStateFlow(Map<String, WorkflowExecution>())
    val executionsFlow = _executionsFlow.asStateFlow()

    private val _runningCountFlow = MutableStateFlow(0)
    val runningCountFlow = _runningCountFlow.asStateFlow()

    fun registerWorkflow(definition: WorkflowDefinition) {
        workflows[definition.id] = definition
    }

    fun unregisterWorkflow(workflowId: String) {
        workflows.remove(workflowId)
    }

    fun getWorkflow(workflowId: String): WorkflowDefinition? {
        return workflows[workflowId]
    }

    fun getAllWorkflows(): List<WorkflowDefinition> {
        return workflows.values.toList()
    }

    fun executeWorkflow(
        workflowId: String,
        initialVariables: Map<String, String> = emptyMap(),
        onComplete: (Result<WorkflowExecution>) -> Unit = { },
    ): String {
        val workflow = workflows[workflowId] ?: throw IllegalArgumentException("Workflow not found: $workflowId")

        val execution = WorkflowExecution(
            workflowId = workflowId,
            variables = workflow.variables + initialVariables,
        )

        executions[execution.id] = execution
        updateExecutionsFlow()

        val job = CoroutineScope(Dispatchers.IO).launch {
            executeWorkflowInternal(execution, workflow, onComplete)
        }

        executionJobs[execution.id] = job
        _runningCountFlow.value = executionJobs.count { it.value.isActive }

        return execution.id
    }

    private fun executeWorkflowInternal(
        execution: WorkflowExecution,
        workflow: WorkflowDefinition,
        onComplete: (Result<WorkflowExecution>) -> Unit,
    ) {
        val mutableExecution = execution.copy(status = ExecutionStatus.RUNNING)
        executions[execution.id] = mutableExecution
        updateExecutionsFlow()

        val completedSteps = mutableSetOf<String>()
        val failedSteps = mutableSetOf<String>()
        val stepResults = mutableMapOf<String, StepResult>()

        try {
            // Topological sort
            val sortedSteps = topologicalSort(workflow.steps)

            for (step in sortedSteps) {
                if (!mutableExecution.status.isActive) {
                    throw CancellationException("Workflow cancelled")
                }

                // Check dependencies
                val unmetDeps = step.dependsOn.filter { it !in completedSteps }
                if (unmetDeps.isNotEmpty()) {
                    val stepResult = StepResult(
                        stepId = step.id,
                        status = StepStatus.SKIPPED,
                        error = "Unmet dependencies: ${unmetDeps.joinToString()}",
                    )
                    stepResults[step.id] = stepResult
                    failedSteps.add(step.id)
                    continue
                }

                // Check condition
                if (step.condition != null && !evaluateCondition(step.condition!!, mutableExecution.variables)) {
                    val stepResult = StepResult(
                        stepId = step.id,
                        status = StepStatus.SKIPPED,
                        error = "Condition not met",
                    )
                    stepResults[step.id] = stepResult
                    continue
                }

                // Execute step
                val stepResult = executeStep(step, mutableExecution)
                stepResults[step.id] = stepResult

                if (stepResult.status == StepStatus.COMPLETED) {
                    completedSteps.add(step.id)

                    // Store output variable
                    step.outputVariable?.let { varName ->
                        stepResult.response?.choices?.firstOrNull()?.message?.content?.let { content ->
                            mutableExecution = mutableExecution.copy(
                                variables = mutableExecution.variables + (varName to content)
                            )
                            executions[execution.id] = mutableExecution
                        }
                    }
                } else {
                    failedSteps.add(step.id)

                    // Retry logic
                    var retries = 0
                    var currentResult = stepResult
                    while (retries < step.retryCount && currentResult.status == StepStatus.FAILED && mutableExecution.status.isActive) {
                        delay(1000 * (retries + 1))
                        currentResult = executeStep(step, mutableExecution)
                        stepResults[step.id] = currentResult.copy(retryCount = retries + 1)
                        retries++
                    }

                    if (currentResult.status == StepStatus.FAILED) {
                        // Check if workflow should continue on failure
                        if (!workflow.steps.any { it.dependsOn.contains(step.id) }) {
                            // No dependent steps, continue
                        } else {
                            // Has dependent steps, fail workflow
                            throw Exception("Step failed: ${step.id} - ${currentResult.error}")
                        }
                    } else {
                        completedSteps.add(step.id)
                    }
                }

                // Update execution with step results
                mutableExecution = mutableExecution.copy(stepResults = stepResults.toMap())
                executions[execution.id] = mutableExecution
                updateExecutionsFlow()
            }

            // Complete workflow
            val finalStatus = if (failedSteps.isEmpty()) ExecutionStatus.COMPLETED else ExecutionStatus.FAILED
            val finalExecution = mutableExecution.copy(
                status = finalStatus,
                completedAt = System.currentTimeMillis(),
            )
            executions[execution.id] = finalExecution
            updateExecutionsFlow()

            executionJobs.remove(execution.id)
            _runningCountFlow.value = executionJobs.count { it.value.isActive }

            onComplete(Result.success(finalExecution))

        } catch (e: Exception) {
            val failedExecution = mutableExecution.copy(
                status = ExecutionStatus.FAILED,
                completedAt = System.currentTimeMillis(),
                error = e.message,
            )
            executions[execution.id] = failedExecution
            updateExecutionsFlow()

            executionJobs.remove(execution.id)
            _runningCountFlow.value = executionJobs.count { it.value.isActive }

            onComplete(Result.failure(e))
        }
    }

    private fun executeStep(step: WorkflowStep, execution: WorkflowExecution): StepResult {
        val startTime = System.currentTimeMillis()
        val stepResult = StepResult(
            stepId = step.id,
            status = StepStatus.RUNNING,
            startedAt = startTime,
        )

        // Interpolate variables in prompt
        val prompt = interpolateVariables(step.promptTemplate, execution.variables)

        // Execute via agent orchestrator
        val task = AgentTask.Completion(
            agent = step.agent,
            prompt = prompt,
            model = step.model,
            temperature = step.temperature,
            maxTokens = step.maxTokens,
        )

        val taskId = agentOrchestrator.submitCompletion(task)

        // Wait for completion
        var result: Result<ChatCompletionResponse>? = null
        while (result == null) {
            Thread.sleep(100)
            result = agentOrchestrator.getTaskResult(taskId)
            if (System.currentTimeMillis() - startTime > step.timeoutMs) {
                agentOrchestrator.cancelTask(taskId)
                return StepResult(
                    stepId = step.id,
                    status = StepStatus.FAILED,
                    startedAt = startTime,
                    completedAt = System.currentTimeMillis(),
                    error = "Timeout after ${step.timeoutMs}ms",
                )
            }
        }

        val endTime = System.currentTimeMillis()

        return when (result) {
            is Result.Success -> StepResult(
                stepId = step.id,
                status = StepStatus.COMPLETED,
                startedAt = startTime,
                completedAt = endTime,
                response = result.value,
            )
            is Result.Failure -> StepResult(
                stepId = step.id,
                status = StepStatus.FAILED,
                startedAt = startTime,
                completedAt = endTime,
                error = result.exception.message,
            )
        }
    }

    private fun topologicalSort(steps: List<WorkflowStep>): List<WorkflowStep> {
        val graph = steps.associateBy({ it.id }, { it.dependsOn })
        val visited = mutableSetOf<String>()
        val temp = mutableSetOf<String>()
        val sorted = mutableListOf<WorkflowStep>()

        fun visit(stepId: String) {
            if (stepId in visited) return
            if (stepId in temp) throw Exception("Circular dependency detected")

            temp.add(stepId)
            graph[stepId]?.forEach { dep -> visit(dep) }
            temp.remove(stepId)
            visited.add(stepId)
            steps.find { it.id == stepId }?.let { sorted.add(it) }
        }

        steps.forEach { visit(it.id) }
        return sorted
    }

    private fun evaluateCondition(condition: String, variables: Map<String, String>): Boolean {
        // Simple condition evaluation (can be extended with expression parser)
        val interpolated = interpolateVariables(condition, variables)
        return try {
            // Support basic comparisons: var == "value", var != "value", var > 10, etc.
            when {
                interpolated.contains("==") -> {
                    val parts = interpolated.split("==").map { it.trim() }
                    parts[0] == parts[1].removeSurrounding("\"")
                }
                interpolated.contains("!=") -> {
                    val parts = interpolated.split("!=").map { it.trim() }
                    parts[0] != parts[1].removeSurrounding("\"")
                }
                interpolated.contains(">") -> {
                    val parts = interpolated.split(">").map { it.trim() }
                    parts[0].toDouble() > parts[1].toDouble()
                }
                interpolated.contains("<") -> {
                    val parts = interpolated.split("<").map { it.trim() }
                    parts[0].toDouble() < parts[1].toDouble()
                }
                interpolated.isNotBlank() -> interpolated.toBoolean()
                else -> true
            }
        } catch (e: Exception) {
            false
        }
    }

    private fun interpolateVariables(template: String, variables: Map<String, String>): String {
        var result = template
        variables.forEach { (key, value) ->
            result = result.replace("{{$key}}", value).replace("{$key}", value)
        }
        return result
    }

    fun cancelExecution(executionId: String): Boolean {
        val job = executionJobs.remove(executionId)
        job?.cancel()

        val execution = executions[executionId]
        if (execution != null && execution.status.isActive) {
            val cancelled = execution.copy(
                status = ExecutionStatus.CANCELLED,
                completedAt = System.currentTimeMillis(),
            )
            executions[executionId] = cancelled
            updateExecutionsFlow()
        }
        _runningCountFlow.value = executionJobs.count { it.value.isActive }
        return job != null
    }

    fun getExecution(executionId: String): WorkflowExecution? {
        return executions[executionId]
    }

    fun getAllExecutions(): List<WorkflowExecution> {
        return executions.values.toList().sortedByDescending { it.startedAt }
    }

    fun getRunningExecutions(): List<WorkflowExecution> {
        return executions.values.filter { it.status == ExecutionStatus.RUNNING }.toList()
    }

    fun clearHistory() {
        executions.clear()
        updateExecutionsFlow()
    }

    private fun updateExecutionsFlow() {
        _executionsFlow.value = executions.toMap()
    }

    fun shutdown() {
        executionJobs.values.forEach { it.cancel() }
        executionJobs.clear()
        _runningCountFlow.value = 0
    }
}

// Extension for ExecutionStatus
val ExecutionStatus.isActive: Boolean
    get() = this == ExecutionStatus.RUNNING || this == ExecutionStatus.PENDING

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
}