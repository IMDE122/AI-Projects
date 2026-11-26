# Project Memory - Futuristic Terminal App

## Project Context
- **Created**: 2026-11-21
- **Goal**: Build the most advanced futuristic Android terminal with AI integration
- **Target**: Android 10+ (API 29+)
- **Language**: Kotlin + Jetpack Compose

## Key Decisions
1. **Multi-module architecture** for separation of concerns
2. **freellmapi** as unified AI gateway (per user requirement)
3. **PTY-based terminal** for authentic terminal experience
4. **Jetpack Compose + Canvas** for futuristic UI effects
5. **Koin** for DI (lightweight, Kotlin-first)

## Technical Stack
- **Min SDK**: 29 (Android 10)
- **Target SDK**: 35 (Android 15)
- **Kotlin**: 2.0+
- **Compose**: BOM 2024.10+
- **Coroutines**: 1.8+
- **Room**: 2.6+
- **Koin**: 3.5+
- **OkHttp**: 4.12+
- **Coil**: 2.6+ (image loading)

## AI Integration Details
- **freellmapi endpoint**: https://github.com/tashfeenahmed/freellmapi/blob/main/docs/en/clients/02-supported-agents.md
- **Supported agents**: Codex, Claude, and others via freellmapi
- **Authentication**: API key in Android Keystore
- **Streaming**: Server-sent events for real-time responses

## UI/UX Decisions
- **Theme**: Cyberpunk neon (primary: #00ffff, secondary: #ff00ff, accent: #ffff00)
- **Background**: Animated particle system with GPU shaders
- **Font**: JetBrains Mono + Space Mono for headers
- **Animations**: 60fps target, spring physics
- **Tabs**: Horizontal scroll with drag-reorder
- **Split panes**: Horizontal/vertical with resize handles

## Known Constraints
- PTY requires rooted device or termux-style approach for full shell access
- freellmapi rate limits apply
- Battery optimization for background particle effects
- Storage permissions for plugin system

## Team Preferences
- No XML layouts (100% Compose)
- Functional programming style where practical
- Comprehensive testing (unit + UI + integration)
- Documentation as code (KDoc + README per module)