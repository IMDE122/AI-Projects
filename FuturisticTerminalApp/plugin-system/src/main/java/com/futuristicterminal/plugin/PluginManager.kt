package com.futuristicterminal.plugin

import com.futuristicterminal.shared.Constants
import com.futuristicterminal.terminal.TerminalSession
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.util.concurrent.ConcurrentHashMap
import kotlin.uuid.Uuid

@Serializable
data class PluginManifest(
    val id: String,
    val name: String,
    val version: String,
    val description: String,
    val author: String,
    val minApiVersion: Int = 1,
    val permissions: List<PluginPermission> = emptyList(),
    val commands: List<PluginCommand> = emptyList(),
    val hooks: List<PluginHook> = emptyList(),
    val dependencies: List<String> = emptyList(),
)

enum class PluginPermission {
    TERMINAL_READ,
    TERMINAL_WRITE,
    TERMINAL_EXECUTE,
    FILE_READ,
    FILE_WRITE,
    NETWORK_ACCESS,
    AI_ACCESS,
    SYSTEM_INFO,
    CLIPBOARD,
    NOTIFICATIONS,
}

@Serializable
data class PluginCommand(
    val name: String,
    val description: String,
    val usage: String,
    val aliases: List<String> = emptyList(),
    val requiresPermission: List<PluginPermission> = emptyList(),
)

@Serializable
data class PluginHook(
    val event: HookEvent,
    val priority: Int = 0,
)

enum class HookEvent {
    ON_STARTUP,
    ON_SHUTDOWN,
    ON_SESSION_CREATE,
    ON_SESSION_DESTROY,
    ON_COMMAND_EXECUTE,
    ON_COMMAND_COMPLETE,
    ON_OUTPUT_RECEIVED,
    ON_INPUT_SENT,
    ON_RESIZE,
    ON_THEME_CHANGE,
    ON_AI_REQUEST,
    ON_AI_RESPONSE,
}

@Serializable
data class PluginContext(
    val pluginId: String,
    val terminal: TerminalSession? = null,
    val workingDirectory: String = System.getProperty("user.dir"),
    val environment: Map<String, String> = System.getenv(),
    val config: Map<String, String> = emptyMap(),
)

interface Plugin {
    val manifest: PluginManifest

    fun onLoad(context: PluginContext): Result<Unit>
    fun onUnload(): Result<Unit>
    fun onCommand(command: String, args: List<String>, context: PluginContext): Result<String>
    fun onHook(event: HookEvent, data: Any?, context: PluginContext): Result<Unit>
}

sealed class Result<out T> {
    data class Success<out T>(val value: T) : Result<T>()
    data class Failure(val error: String) : Result<Nothing>()

    companion object {
        fun <T> success(value: T): Result<T> = Success(value)
        fun <T> failure(error: String): Result<T> = Failure(error)
    }

    val isSuccess: Boolean get() = this is Success
    val isFailure: Boolean get() = this is Failure
    val valueOrNull: T? get() = if (this is Success) value else null
    val errorOrNull: String? get() = if (this is Failure) error else null
}

class PluginManager(
    private val pluginDirectory: File,
) {
    private val plugins = ConcurrentHashMap<String, LoadedPlugin>()
    private val commandRegistry = ConcurrentHashMap<String, PluginCommandInfo>()
    private val hookRegistry = ConcurrentHashMap<HookEvent, MutableList<PluginHookInfo>>()
    private val json = Json { ignoreUnknownKeys = true }

    // State flows
    private val _pluginsFlow = MutableStateFlow(Map<String, LoadedPlugin>())
    val pluginsFlow = _pluginsFlow.asStateFlow()

    private val _loadedCountFlow = MutableStateFlow(0)
    val loadedCountFlow = _loadedCountFlow.asStateFlow()

    data class LoadedPlugin(
        val manifest: PluginManifest,
        val instance: Plugin,
        val context: PluginContext,
        val isEnabled: Boolean = true,
        val loadTime: Long = System.currentTimeMillis(),
    )

    data class PluginCommandInfo(
        val command: PluginCommand,
        val pluginId: String,
    )

    data class PluginHookInfo(
        val hook: PluginHook,
        val pluginId: String,
    )

    init {
        pluginDirectory.mkdirs()
    }

    fun loadAllPlugins(): List<Result<Unit>> {
        val results = mutableListOf<Result<Unit>>()
        pluginDirectory.listFiles()?.filter { it.isDirectory }?.forEach { pluginDir ->
            results.add(loadPlugin(pluginDir))
        }
        updateFlows()
        return results
    }

    fun loadPlugin(pluginDir: File): Result<Unit> {
        return try {
            val manifestFile = File(pluginDir, "plugin.json")
            if (!manifestFile.exists()) {
                return Result.failure("Plugin manifest not found: $manifestFile")
            }

            val manifestJson = manifestFile.readText()
            val manifest = json.decodeFromString<PluginManifest>(manifestJson)

            // Check if already loaded
            if (plugins.containsKey(manifest.id)) {
                return Result.failure("Plugin already loaded: ${manifest.id}")
            }

            // Load plugin class (simplified - in real implementation would use classloader)
            val pluginClass = Class.forName("${manifest.id}.PluginImpl")
            val pluginInstance = pluginClass.getDeclaredConstructor().newInstance() as Plugin

            // Create context
            val context = PluginContext(
                pluginId = manifest.id,
                workingDirectory = pluginDir.absolutePath,
            )

            // Initialize plugin
            val initResult = pluginInstance.onLoad(context)
            if (initResult.isFailure) {
                return Result.failure("Plugin initialization failed: ${initResult.errorOrNull}")
            }

            // Register commands
            manifest.commands.forEach { cmd ->
                commandRegistry[cmd.name] = PluginCommandInfo(cmd, manifest.id)
                cmd.aliases.forEach { alias ->
                    commandRegistry[alias] = PluginCommandInfo(cmd, manifest.id)
                }
            }

            // Register hooks
            manifest.hooks.forEach { hook ->
                val list = hookRegistry.getOrPut(hook.event) { mutableListOf() }
                list.add(PluginHookInfo(hook, manifest.id))
                // Sort by priority
                list.sortByDescending { it.hook.priority }
            }

            // Store loaded plugin
            val loadedPlugin = LoadedPlugin(
                manifest = manifest,
                instance = pluginInstance,
                context = context,
            )
            plugins[manifest.id] = loadedPlugin

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure("Failed to load plugin: ${e.message}")
        }
    }

    fun unloadPlugin(pluginId: String): Result<Unit> {
        val plugin = plugins.remove(pluginId)
        return if (plugin != null) {
            // Unregister commands
            plugin.manifest.commands.forEach { cmd ->
                commandRegistry.remove(cmd.name)
                cmd.aliases.forEach { commandRegistry.remove(it) }
            }

            // Unregister hooks
            plugin.manifest.hooks.forEach { hook ->
                hookRegistry[hook.event]?.removeAll { it.pluginId == pluginId }
            }

            // Call onUnload
            plugin.instance.onUnload()

            updateFlows()
            Result.success(Unit)
        } else {
            Result.failure("Plugin not found: $pluginId")
        }
    }

    fun enablePlugin(pluginId: String): Result<Unit> {
        val plugin = plugins[pluginId]
        return if (plugin != null) {
            plugins[pluginId] = plugin.copy(isEnabled = true)
            updateFlows()
            Result.success(Unit)
        } else {
            Result.failure("Plugin not found: $pluginId")
        }
    }

    fun disablePlugin(pluginId: String): Result<Unit> {
        val plugin = plugins[pluginId]
        return if (plugin != null) {
            plugins[pluginId] = plugin.copy(isEnabled = false)
            updateFlows()
            Result.success(Unit)
        } else {
            Result.failure("Plugin not found: $pluginId")
        }
    }

    fun executeCommand(command: String, args: List<String>, terminal: TerminalSession?): Result<String> {
        val commandInfo = commandRegistry[command]
        return if (commandInfo != null) {
            val plugin = plugins[commandInfo.pluginId]
            if (plugin == null || !plugin.isEnabled) {
                Result.failure("Plugin not loaded or disabled: ${commandInfo.pluginId}")
            } else {
                val context = plugin.context.copy(terminal = terminal)
                plugin.instance.onCommand(command, args, context)
            }
        } else {
            Result.failure("Unknown command: $command")
        }
    }

    fun triggerHook(event: HookEvent, data: Any?, terminal: TerminalSession?) {
        val hooks = hookRegistry[event] ?: return

        hooks.forEach { hookInfo ->
            val plugin = plugins[hookInfo.pluginId]
            if (plugin != null && plugin.isEnabled) {
                val context = plugin.context.copy(terminal = terminal)
                CoroutineScope(Dispatchers.IO).launch {
                    plugin.instance.onHook(event, data, context)
                }
            }
        }
    }

    fun getPlugin(pluginId: String): LoadedPlugin? {
        return plugins[pluginId]
    }

    fun getAllPlugins(): List<LoadedPlugin> {
        return plugins.values.toList()
    }

    fun getEnabledPlugins(): List<LoadedPlugin> {
        return plugins.values.filter { it.isEnabled }.toList()
    }

    fun getAvailableCommands(): List<PluginCommandInfo> {
        return commandRegistry.values.toList()
    }

    fun hasPermission(pluginId: String, permission: PluginPermission): Boolean {
        val plugin = plugins[pluginId]
        return plugin?.manifest?.permissions?.contains(permission) == true
    }

    private fun updateFlows() {
        _pluginsFlow.value = plugins.toMap()
        _loadedCountFlow.value = plugins.count { it.value.isEnabled }
    }

    fun shutdown() {
        plugins.keys.toList().forEach { unloadPlugin(it) }
    }
}

// Built-in plugins

// Git plugin
class GitPlugin : Plugin {
    override val manifest = PluginManifest(
        id = "git",
        name = "Git Integration",
        version = "1.0.0",
        description = "Git commands and repository status",
        author = "FuturisticTerminal Team",
        commands = listOf(
            PluginCommand("git", "Execute git command", "git <args...>", aliases = listOf("g")),
            PluginCommand("gst", "Git status shortcut", "gst"),
            PluginCommand("gco", "Git checkout shortcut", "gco <branch>"),
            PluginCommand("gcm", "Git commit shortcut", "gcm <message>"),
            PluginCommand("gpush", "Git push shortcut", "gpush"),
            PluginCommand("gpull", "Git pull shortcut", "gpull"),
        ),
        hooks = listOf(
            PluginHook(HookEvent.ON_COMMAND_EXECUTE),
        ),
        permissions = listOf(PluginPermission.TERMINAL_EXECUTE, PluginPermission.FILE_READ),
    )

    override fun onLoad(context: PluginContext): Result<Unit> {
        return Result.success(Unit)
    }

    override fun onUnload(): Result<Unit> {
        return Result.success(Unit)
    }

    override fun onCommand(command: String, args: List<String>, context: PluginContext): Result<String> {
        return when (command) {
            "git", "g" -> {
                val gitArgs = args.joinToString(" ")
                Result.success("Executing: git $gitArgs\n(Would run git command in ${context.workingDirectory})")
            }
            "gst" -> Result.success("Executing: git status\n(Would show git status)")
            "gco" -> if (args.isNotEmpty()) Result.success("Executing: git checkout ${args[0]}") else Result.failure("Usage: gco <branch>")
            "gcm" -> if (args.isNotEmpty()) Result.success("Executing: git commit -m \"${args.joinToString(" ")}\"") else Result.failure("Usage: gcm <message>")
            "gpush" -> Result.success("Executing: git push")
            "gpull" -> Result.success("Executing: git pull")
            else -> Result.failure("Unknown git command: $command")
        }
    }

    override fun onHook(event: HookEvent, data: Any?, context: PluginContext): Result<Unit> {
        return Result.success(Unit)
    }
}

// Docker plugin
class DockerPlugin : Plugin {
    override val manifest = PluginManifest(
        id = "docker",
        name = "Docker Integration",
        version = "1.0.0",
        description = "Docker container management",
        author = "FuturisticTerminal Team",
        commands = listOf(
            PluginCommand("docker", "Execute docker command", "docker <args...>", aliases = listOf("d")),
            PluginCommand("dps", "List containers", "dps"),
            PluginCommand("dlogs", "Show container logs", "dlogs <container>"),
            PluginCommand("dexec", "Execute in container", "dexec <container> <command>"),
            PluginCommand("dbuild", "Build image", "dbuild <path>"),
            PluginCommand("drun", "Run container", "drun <image>"),
        ),
        permissions = listOf(PluginPermission.TERMINAL_EXECUTE, PluginPermission.NETWORK_ACCESS),
    )

    override fun onLoad(context: PluginContext): Result<Unit> = Result.success(Unit)
    override fun onUnload(): Result<Unit> = Result.success(Unit)

    override fun onCommand(command: String, args: List<String>, context: PluginContext): Result<String> {
        return when (command) {
            "docker", "d" -> Result.success("Executing: docker ${args.joinToString(" ")}")
            "dps" -> Result.success("Executing: docker ps")
            "dlogs" -> if (args.isNotEmpty()) Result.success("Executing: docker logs ${args[0]}") else Result.failure("Usage: dlogs <container>")
            "dexec" -> if (args.size >= 2) Result.success("Executing: docker exec -it ${args[0]} ${args.drop(1).joinToString(" ")}") else Result.failure("Usage: dexec <container> <command>")
            "dbuild" -> if (args.isNotEmpty()) Result.success("Executing: docker build ${args[0]}") else Result.failure("Usage: dbuild <path>")
            "drun" -> if (args.isNotEmpty()) Result.success("Executing: docker run -it ${args[0]}") else Result.failure("Usage: drun <image>")
            else -> Result.failure("Unknown docker command: $command")
        }
    }

    override fun onHook(event: HookEvent, data: Any?, context: PluginContext): Result<Unit> = Result.success(Unit)
}

// AI Assistant plugin
class AIAssistantPlugin : Plugin {
    override val manifest = PluginManifest(
        id = "ai-assistant",
        name = "AI Assistant",
        version = "1.0.0",
        description = "AI-powered code assistance and chat",
        author = "FuturisticTerminal Team",
        commands = listOf(
            PluginCommand("ai", "Ask AI a question", "ai <question>", aliases = listOf("ask")),
            PluginCommand("codex", "Ask Codex for code help", "codex <prompt>", aliases = listOf("cx")),
            PluginCommand("claude", "Ask Claude for help", "claude <prompt>", aliases = listOf("cl")),
            PluginCommand("explain", "Explain code or concept", "explain <topic>"),
            PluginCommand("review", "Review code for issues", "review <file>"),
            PluginCommand("refactor", "Refactor code suggestion", "refactor <file>"),
        ),
        hooks = listOf(
            PluginHook(HookEvent.ON_AI_REQUEST),
            PluginHook(HookEvent.ON_AI_RESPONSE),
        ),
        permissions = listOf(PluginPermission.AI_ACCESS, PluginPermission.TERMINAL_READ, PluginPermission.TERMINAL_WRITE),
    )

    override fun onLoad(context: PluginContext): Result<Unit> = Result.success(Unit)
    override fun onUnload(): Result<Unit> = Result.success(Unit)

    override fun onCommand(command: String, args: List<String>, context: PluginContext): Result<String> {
        val prompt = args.joinToString(" ")
        return when (command) {
            "ai", "ask" -> if (prompt.isNotEmpty()) Result.success("[AI] Thinking about: $prompt\n(Would query AI via freellmapi)") else Result.failure("Usage: ai <question>")
            "codex", "cx" -> if (prompt.isNotEmpty()) Result.success("[Codex] Analyzing: $prompt\n(Would query Codex via freellmapi)") else Result.failure("Usage: codex <prompt>")
            "claude", "cl" -> if (prompt.isNotEmpty()) Result.success("[Claude] Processing: $prompt\n(Would query Claude via freellmapi)") else Result.failure("Usage: claude <prompt>")
            "explain" -> if (prompt.isNotEmpty()) Result.success("[AI] Explaining: $prompt\n(Would provide explanation)") else Result.failure("Usage: explain <topic>")
            "review" -> if (prompt.isNotEmpty()) Result.success("[AI] Reviewing: $prompt\n(Would perform code review)") else Result.failure("Usage: review <file>")
            "refactor" -> if (prompt.isNotEmpty()) Result.success("[AI] Refactoring: $prompt\n(Would suggest refactoring)") else Result.failure("Usage: refactor <file>")
            else -> Result.failure("Unknown AI command: $command")
        }
    }

    override fun onHook(event: HookEvent, data: Any?, context: PluginContext): Result<Unit> = Result.success(Unit)
}

// System info plugin
class SystemPlugin : Plugin {
    override val manifest = PluginManifest(
        id = "system",
        name = "System Information",
        version = "1.0.0",
        description = "System monitoring and information",
        author = "FuturisticTerminal Team",
        commands = listOf(
            PluginCommand("sysinfo", "Show system information", "sysinfo"),
            PluginCommand("cpu", "Show CPU info", "cpu"),
            PluginCommand("mem", "Show memory info", "mem"),
            PluginCommand("disk", "Show disk info", "disk"),
            PluginCommand("net", "Show network info", "net"),
            PluginCommand("proc", "Show process list", "proc"),
            PluginCommand("env", "Show environment variables", "env"),
        ),
        permissions = listOf(PluginPermission.SYSTEM_INFO),
    )

    override fun onLoad(context: PluginContext): Result<Unit> = Result.success(Unit)
    override fun onUnload(): Result<Unit> = Result.success(Unit)

    override fun onCommand(command: String, args: List<String>, context: PluginContext): Result<String> {
        return when (command) {
            "sysinfo" -> Result.success("System Information:\n  OS: Android\n  Architecture: ${System.getProperty("os.arch")}\n  Java: ${System.getProperty("java.version")}\n  User: ${System.getProperty("user.name")}\n  Dir: ${context.workingDirectory}")
            "cpu" -> Result.success("CPU Info:\n  Cores: ${Runtime.getRuntime().availableProcessors()}\n  Arch: ${System.getProperty("os.arch")}")
            "mem" -> {
                val runtime = Runtime.getRuntime()
                val total = runtime.totalMemory() / 1024 / 1024
                val free = runtime.freeMemory() / 1024 / 1024
                val used = total - free
                Result.success("Memory:\n  Total: ${total}MB\n  Used: ${used}MB\n  Free: ${free}MB")
            }
            "disk" -> Result.success("Disk: (Would show disk usage)")
            "net" -> Result.success("Network: (Would show network interfaces)")
            "proc" -> Result.success("Processes: (Would show process list)")
            "env" -> {
                val envVars = context.environment.toList().sortedBy { it.first }.take(20)
                Result.success("Environment Variables:\n${envVars.map { "  ${it.first}=${it.second}" }.joinToString("\n")}\n... (${context.environment.size} total)")
            }
            else -> Result.failure("Unknown system command: $command")
        }
    }

    override fun onHook(event: HookEvent, data: Any?, context: PluginContext): Result<Unit> = Result.success(Unit)
}