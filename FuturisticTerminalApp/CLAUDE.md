# Futuristic Terminal App - CLAUDE.md

## Project Overview
An advanced Android terminal application with cyberpunk aesthetics, integrating Codex and Claude AI agents via freellmapi.

## Key Technologies
- **Platform**: Android (Kotlin + Jetpack Compose)
- **Terminal**: PTY-based terminal emulator (termux/terminal-emulator approach)
- **AI Integration**: freellmapi for Codex and Claude access
- **UI Framework**: Jetpack Compose with custom Canvas rendering for effects
- **Architecture**: MVVM + Clean Architecture + Multi-module

## Project Structure
```
FuturisticTerminalApp/
├── app/                    # Main app module
├── terminal-core/          # Terminal engine (PTY, sessions, rendering)
├── ai-agents/              # AI client libraries (Codex, Claude, freellmapi)
├── ui-effects/             # Neon, particle, holographic effects
├── workflow-engine/        # Multi-agent workflow orchestration
├── plugin-system/          # Plugin architecture
└── shared/                 # Shared utilities, constants, extensions
```

## Development Guidelines

### Code Style
- Kotlin with ktlint + detekt
- Jetpack Compose for UI
- Coroutines + Flow for async
- Koin for dependency injection
- Room for local storage

### Key Principles
1. **Performance First**: Terminal rendering at 60fps minimum
2. **Battery Conscious**: Efficient background processing
3. **Privacy**: No telemetry without consent, local-first
4. **Extensibility**: Plugin system for everything
5. **Accessibility**: TalkBack, high contrast, scalable text

### AI Integration Patterns
- Use freellmapi as unified gateway
- Implement streaming responses for real-time feel
- Cache responses locally for offline access
- Support multiple concurrent AI sessions
- Agent orchestration with workflow DSL

### UI/UX Requirements
- Cyberpunk/neon color scheme (customizable themes)
- Particle background animation (GPU accelerated)
- Holographic UI elements with depth
- Smooth 60fps animations
- Split-pane terminal support
- Tab management with drag-reorder
- Command palette (Cmd+K style)

## Build Commands
```bash
./gradlew assembleDebug          # Debug build
./gradlew assembleRelease        # Release build
./gradlew test                   # Unit tests
./gradlew connectedAndroidTest   # Instrumented tests
./gradlew ktlintCheck            # Lint check
./gradlew detekt                 # Static analysis
```

## Testing Strategy
- Unit tests for business logic (JUnit + MockK)
- UI tests with Compose Test Rules
- Terminal emulation tests (headless PTY)
- Integration tests with mock freellmapi server
- Performance benchmarks for rendering

## Deployment
- Internal testing: Firebase App Distribution
- Beta: Google Play Internal Testing
- Production: Google Play Store (staged rollout)

## Security Considerations
- API keys in Android Keystore
- Certificate pinning for freellmapi
- No logging of sensitive data
- Biometric auth for sensitive operations
- Encrypted local database (SQLCipher)

## Future Roadmap
- [ ] AR/VR terminal mode
- [ ] Collaborative editing (CRDT)
- [ ] Local LLM support (llama.cpp)
- [ ] Plugin marketplace
- [ ] Cloud sync for settings/history