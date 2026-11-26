# Futuristic Terminal App

An advanced, futuristic Android terminal application with integrated Codex and Claude AI agents, featuring a cyberpunk/neon aesthetic, multi-agent orchestration, and seamless integration with the freellmapi for instant AI access.

## Features

- **Futuristic UI**: Cyberpunk/neon theme with animated backgrounds, particle effects, and holographic elements
- **Multi-Terminal Support**: Multiple terminal sessions with tabs and split panes
- **Codex Integration**: Full Codex CLI integration for code generation and editing
- **Claude Integration**: Direct Claude API access via freellmapi
- **Multi-Agent Orchestration**: Run multiple AI agents in parallel with workflow support
- **Real-time Collaboration**: Shared terminal sessions with live sync
- **Plugin System**: Extensible architecture for custom commands and integrations
- **Voice Commands**: Voice-activated terminal control
- **AR/VR Ready**: Spatial computing support for future expansion

## Architecture

```
app/
├── src/main/
│   ├── java/com/futuristicterminal/
│   │   ├── MainActivity.java
│   │   ├── terminal/
│   │   │   ├── TerminalEngine.java
│   │   │   ├── TerminalSession.java
│   │   │   ├── TerminalView.java
│   │   │   └── PTYManager.java
│   │   ├── ai/
│   │   │   ├── CodexClient.java
│   │   │   ├── ClaudeClient.java
│   │   │   ├── FreeLLMAPIClient.java
│   │   │   └── AgentOrchestrator.java
│   │   ├── ui/
│   │   │   ├── NeonTheme.java
│   │   │   ├── ParticleBackground.java
│   │   │   ├── HolographicEffects.java
│   │   │   └── TerminalTabs.java
│   │   ├── workflow/
│   │   │   ├── WorkflowEngine.java
│   │   │   ├── WorkflowParser.java
│   │   │   └── AgentManager.java
│   │   └── plugin/
│   │       ├── PluginManager.java
│   │       └── PluginInterface.java
│   ├── res/
│   │   ├── layout/
│   │   ├── drawable/
│   │   ├── values/
│   │   └── xml/
│   └── assets/
│       ├── shaders/
│       ├── fonts/
│       └── configs/
```

## Setup

1. Clone the repository
2. Open in Android Studio
3. Sync Gradle dependencies
4. Build and run on device/emulator

## Configuration

Create `local.properties` with:
```
freellmapi.key=your_api_key
freellmapi.base_url=https://api.freellmapi.com
```

## License

MIT License