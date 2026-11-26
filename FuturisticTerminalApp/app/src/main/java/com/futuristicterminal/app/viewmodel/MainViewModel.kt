package com.futuristicterminal.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.futuristicterminal.ai.AgentOrchestrator
import com.futuristicterminal.ai.AgentTask
import com.futuristicterminal.ai.AgentType
import com.futuristicterminal.ai.FreeLLMAPIClient
import com.futuristicterminal.ai.Result
import com.futuristicterminal.ai.SecureApiKeyManager
import com.futuristicterminal.plugin.PluginManager
import com.futuristicterminal.terminal.PTYManager
import com.futuristicterminal.terminal.TerminalSession
import com.futuristicterminal.workflow.WorkflowEngine
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import java.io.File
import java.util.concurrent.ConcurrentHashMap
import kotlin.uuid.Uuid

@dagger.hilt.android.lifecycle.HiltViewModel
class MainViewModel @javax.inject.Inject constructor(
    private val secureApiKeyManager: SecureApiKeyManager,
) : ViewModel() {

    // Core components
    private val ptyManager = PTYManager.getInstance()
    private val freeLLMClient: FreeLLMAPIClient? = initializeAI()
    private val agentOrchestrator: AgentOrchestrator? = freeLLMClient?.let { AgentOrchestrator(it) }
    private val workflowEngine: WorkflowEngine? = agentOrchestrator?.let { WorkflowEngine(it) }
    private val pluginManager = PluginManager(File(filesDir, "plugins"))

    // Terminal sessions
    private val sessions = ConcurrentHashMap<String, TerminalSession>()
    private var activeSessionId: String? = null

    // State flows
    private val _sessionsFlow = MutableStateFlow<List<TerminalSession>>(emptyList())
    val sessionsFlow = _sessionsFlow.asStateFlow()

    private val _activeSessionFlow = MutableStateFlow<TerminalSession?>(null)
    val activeSessionFlow = _activeSessionFlow.asStateFlow()

    private val _aiResponseFlow = MutableStateFlow<String>("")
    val aiResponseFlow = _aiResponseFlow.asStateFlow()

    private val _isAIProcessingFlow = MutableStateFlow(false)
    val isAIProcessingFlow = _isAIProcessingFlow.asStateFlow()

    private val _currentThemeFlow = MutableStateFlow(0) // 0=Cyberpunk, 1=Matrix, 2=Synthwave, 3=Ocean, 4=Fire
    val currentThemeFlow = _currentThemeFlow.asStateFlow()

    private val _showAIPanelFlow = MutableStateFlow(false)
    val showAIPanelFlow = _showAIPanelFlow.asStateFlow()

    private val _showWorkflowPanelFlow = MutableStateFlow(false)
    val showWorkflowPanelFlow = _showWorkflowPanelFlow.asStateFlow()

    private val _showPluginPanelFlow = MutableStateFlow(false)
    val showPluginPanelFlow = _showPluginPanelFlow.asStateFlow()

    init {
        initialize()
    }

    private fun initializeAI(): FreeLLMAPIClient? {
        val apiKey = secureApiKeyManager.getApiKey() ?:
            "freellmapi-69aefe1e9a735f460d688b8cea6501444b2517a7b87a5db7"
        val baseUrl = secureApiKeyManager.getBaseUrl()

        // Initialize with default key if not set
        secureApiKeyManager.initializeWithDefaultKey(apiKey)

        return FreeLLMAPIClient.initialize(apiKey, baseUrl)
    }

    private fun initialize() {
        // Create default terminal session
        createSession()

        // Start agent orchestrator
        agentOrchestrator?.start()

        // Load plugins
        viewModelScope.launch {
            pluginManager.loadAllPlugins()
            // Load built-in plugins
            registerBuiltInPlugins()
        }

        // Start PTY reader
        startPTYReader()
    }

    private fun registerBuiltInPlugins() {
        // In a real implementation, these would be loaded from plugin JARs
        // For now, we register them programmatically
    }

    private fun startPTYReader() {
        viewModelScope.launch {
            val outputChannel = ptyManager.output
            for (data in outputChannel) {
                activeSessionId?.let { sessionId ->
                    sessions[sessionId]?.write(data)
                }
            }
        }

        viewModelScope.launch {
            val errorChannel = ptyManager.errors
            for (error in errorChannel) {
                // Handle PTY errors
            }
        }
    }

    // Session management
    fun createSession(
        shell: String = "/system/bin/sh",
        cols: Int = 80,
        rows: Int = 24,
    ): TerminalSession {
        val sessionId = Uuid.random().toString()
        val session = TerminalSession(sessionId, cols, rows)
        sessions[sessionId] = session

        // Start PTY for first session
        if (sessions.size == 1) {
            ptyManager.startSession(shell = shell, cols = cols, rows = rows)
        }

        if (activeSessionId == null) {
            setActiveSession(sessionId)
        }

        updateSessionsFlow()
        return session
    }

    fun closeSession(sessionId: String) {
        sessions.remove(sessionId)
        if (activeSessionId == sessionId) {
            activeSessionId = sessions.keys.firstOrNull()
            activeSessionId?.let { setActiveSession(it) }
        }
        updateSessionsFlow()

        if (sessions.isEmpty()) {
            ptyManager.shutdown()
        }
    }

    fun setActiveSession(sessionId: String) {
        activeSessionId = sessionId
        val session = sessions[sessionId]
        _activeSessionFlow.value = session
        session?.let { ptyManager.resize(it.cols, it.rows) }
    }

    fun getActiveSession(): TerminalSession? {
        return activeSessionId?.let { sessions[it] }
    }

    fun getSession(sessionId: String): TerminalSession? {
        return sessions[sessionId]
    }

    private fun updateSessionsFlow() {
        _sessionsFlow.value = sessions.values.toList().sortedBy { it.id }
    }

    // Terminal input handling
    fun sendInput(text: String) {
        activeSessionId?.let { sessionId ->
            sessions[sessionId]?.writeString(text)
            ptyManager.writeString(text)
        }
    }

    fun sendSpecialKey(key: String) {
        activeSessionId?.let { sessionId ->
            sessions[sessionId]?.writeString(keyToEscapeSequence(key))
            ptyManager.sendKey(key)
        }
    }

    private fun keyToEscapeSequence(key: String): String {
        return when (key) {
            "ENTER" -> "\r"
            "TAB" -> "\t"
            "BACKSPACE" -> "\u007F"
            "ESCAPE" -> "\u001B"
            "UP" -> "\u001B[A"
            "DOWN" -> "\u001B[B"
            "RIGHT" -> "\u001B[C"
            "LEFT" -> "\u001B[D"
            "HOME" -> "\u001B[H"
            "END" -> "\u001B[F"
            "PAGE_UP" -> "\u001B[5~"
            "PAGE_DOWN" -> "\u001B[6~"
            "INSERT" -> "\u001B[2~"
            "DELETE" -> "\u001B[3~"
            "F1" -> "\u001BOP"
            "F2" -> "\u001BOQ"
            "F3" -> "\u001BOR"
            "F4" -> "\u001BOS"
            "F5" -> "\u001B[15~"
            "F6" -> "\u001B[17~"
            "F7" -> "\u001B[18~"
            "F8" -> "\u001B[19~"
            "F9" -> "\u001B[20~"
            "F10" -> "\u001B[21~"
            "F11" -> "\u001B[23~"
            "F12" -> "\u001B[24~"
            else -> key
        }
    }

    fun resizeTerminal(cols: Int, rows: Int) {
        activeSessionId?.let { sessionId ->
            sessions[sessionId]?.resize(cols, rows)
            ptyManager.resize(cols, rows)
        }
    }

    // AI Integration
    fun askAI(
        agent: AgentType,
        prompt: String,
        model: String? = null,
        temperature: Float = 0.7f,
        maxTokens: Int = 8192,
        systemPrompt: String? = null,
        onChunk: ((String) -> Unit)? = null,
        onComplete: ((Result<com.futuristicterminal.ai.ChatCompletionResponse>) -> Unit)? = null,
    ) {
        _isAIProcessingFlow.value = true
        _aiResponseFlow.value = ""

        val task = if (onChunk != null) {
            AgentTask.Stream(
                agent = agent,
                prompt = prompt,
                model = model,
                temperature = temperature,
                maxTokens = maxTokens,
                systemPrompt = systemPrompt,
                onChunk = { chunk ->
                    _aiResponseFlow.value += chunk
                    onChunk(chunk)
                },
                onComplete = { result ->
                    _isAIProcessingFlow.value = false
                    onComplete?.invoke(result)
                },
            )
        } else {
            AgentTask.Completion(
                agent = agent,
                prompt = prompt,
                model = model,
                temperature = temperature,
                maxTokens = maxTokens,
                systemPrompt = systemPrompt,
            )
        }

        val taskId = agentOrchestrator?.submitCompletion(task as AgentTask.Completion)
            ?: agentOrchestrator?.submitStream(task as AgentTask.Stream)
            ?: return

        if (onChunk == null) {
            viewModelScope.launch {
                while (true) {
                    val result = agentOrchestrator?.getTaskResult(taskId)
                    if (result != null) {
                        _isAIProcessingFlow.value = false
                        onComplete?.invoke(result)
                        break
                    }
                    delay(100)
                }
            }
        }
    }

    fun askCodex(prompt: String, onChunk: ((String) -> Unit)? = null, onComplete: ((Result<com.futuristicterminal.ai.ChatCompletionResponse>) -> Unit)? = null) {
        askAI(AgentType.CODEX, prompt, onChunk = onChunk, onComplete = onComplete)
    }

    fun askClaude(prompt: String, onChunk: ((String) -> Unit)? = null, onComplete: ((Result<com.futuristicterminal.ai.ChatCompletionResponse>) -> Unit)? = null) {
        askAI(AgentType.CLAUDE, prompt, onChunk = onChunk, onComplete = onComplete)
    }

    // Workflow execution
    fun executeWorkflow(workflowId: String, variables: Map<String, String> = emptyMap()) {
        workflowEngine?.executeWorkflow(workflowId, variables) { result ->
            // Handle workflow completion
        }
    }

    // Plugin management
    fun executePluginCommand(command: String, args: List<String>): com.futuristicterminal.plugin.Result<String> {
        val session = getActiveSession()
        return pluginManager.executeCommand(command, args, session)
    }

    fun getAvailablePluginCommands(): List<com.futuristicterminal.plugin.PluginManager.PluginCommandInfo> {
        return pluginManager.getAvailableCommands()
    }

    // Theme management
    fun setTheme(themeIndex: Int) {
        _currentThemeFlow.value = themeIndex.coerceIn(0, 4)
    }

    fun toggleAIPanel() {
        _showAIPanelFlow.value = !_showAIPanelFlow.value
    }

    fun toggleWorkflowPanel() {
        _showWorkflowPanelFlow.value = !_showWorkflowPanelFlow.value
    }

    fun togglePluginPanel() {
        _showPluginPanelFlow.value = !_showPluginPanelFlow.value
    }

    // API key management
    fun updateApiKey(newKey: String): Boolean {
        return secureApiKeyManager.saveApiKey(newKey).also { success ->
            if (success) {
                FreeLLMAPIClient.destroyInstance()
                val client = FreeLLMAPIClient.initialize(newKey, secureApiKeyManager.getBaseUrl())
                // Reinitialize orchestrator
            }
        }
    }

    override fun onCleared() {
        super.onCleared()
        agentOrchestrator?.stop()
        workflowEngine?.shutdown()
        pluginManager.shutdown()
        ptyManager.shutdown()
        PTYManager.destroyInstance()
        FreeLLMAPIClient.destroyInstance()
    }
}