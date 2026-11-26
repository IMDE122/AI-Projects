# PROJECT MEMORY

## Main Vision
Build an OASIS-inspired Roblox universe. Arcade Hub is the central hub, while Project Perfect World and God AI act as the Creator and World Director.

## Arcade Hub
- Slogan: ONE HUB. ENDLESS GAMES.
- Game types: puzzle, battle, classic arcade, competitive games.
- Features: friends, leaderboards, coins, rewards, daily rewards, achievements, and updates.

## Existing Systems To Preserve
- Main
- TetrisBattle
- GodAIObserver
- GodAIWorldDirector

## Previously Reported Progress
- TetrisBattle v14 server module reported ready.
- Main successfully registered Tetris.
- Four games were registered in one build.
- Arcade cabinet prompts and VIP / Double Coins pads were reported ready.
- GodAI Director World Director v1.0 was reported online.

## God AI Architecture
- Hybrid architecture: Roblox internal systems plus an external backend (FreeLLMAPI).
- God AI observes the world, reports status, manages missions, and assists with world creation.
- Long-term genres: classic arcade, social mini-games, RPG, MMO, MOBA, and sports.
- Preserve state and avoid repeating completed work.

## Owner Command Center
- Owner ID: 1358487011.
- Display brand: IMDE.
- Design: Futuristic purple and blue holographic interface (IMPLEMENTED).
- Features: God AI chat, status, inspection, missions, weather, events, announcements, controlled spawning (ALL IMPLEMENTED).

## Asset Review
- Previously reported registry: GodAI_AssetRegistry.
- Review states: PENDING_SCAN, SCANNING, NEEDS_TEST, APPROVED, REJECTED.
- Deployment service: GodAIAssetDeploymentService.
- Assets should be tested and approved before deployment.

## Development Constraints
- Android workflow and Roblox Studio Lite.
- Use Roblox-supported Luau.
- Give exact Explorer paths and step-by-step instructions.
- Do not require Codespaces or paid APIs.
- Do not replace working scripts unnecessarily.

## External AI Setup
- FreeLLMAPI runs inside Ubuntu proot on Termux.
- Claude Code connects through the local API endpoint.
- Workspace root: /root/AI-Projects.
- Never put API keys or credentials in project files.

## Current Implementation Status (Verified Nov 22, 2026)

### FreeLLMAPI Integration ✅
- **FreeLLMAPIClient.luau** — ReplicatedStorage module, OpenAI-compatible chat completions
- **GodAIExternalBridge.luau** — ServerScriptService module, bridges World Director/Observer/Command Center to FreeLLMAPI
- Response caching (60s TTL), health checks, structured command schema

### God AI World Director v2.0.0 ✅
- **GodAIWorldDirector.luau** — ServerScriptService module
- Periodic world observation (30s), mission management, entity spawning, world events, weather control, announcements
- Owner Command Center RemoteFunction handlers (spawn, weather, event, announce, mission, inspect, time, ai bridge toggle)
- Auto-starts via Main.server.luau

### Owner Command Center UI ✅
- **OwnerCommandCenter.luau** — StarterPlayerScripts LocalScript
- Tabs: Dashboard (stats, quick actions, activity log), AI Chat (conversational God AI), World Control (weather, time, spawning, announcements), Missions, Assets, Settings
- IMDE brand: purple/blue holographic theme, animated glow effects
- Owner-only access (UserId 1358487011), toggled with Insert key

### Server Initialization ✅
- **Main.server.luau** — ServerScriptService Script
- Loads modules in dependency order, starts God AI Director, registers TetrisBattle, owner detection, 60s health status logging

### Documentation ✅
- **STUDIO_LITE_INSTALL.md** — Complete Android Studio Lite installation guide with 3 network config options

## Next Priority Tasks
1. **Install in Studio Lite** using STUDIO_LITE_INSTALL.md
2. **Verify FreeLLMAPI connectivity** from Android device
3. **Test Owner Command Center** end-to-end
4. **Implement Asset Registry** (GodAI_AssetRegistry)
5. **Implement Deployment Service** (GodAIAssetDeploymentService)
6. **Define world-generation/asset-approval workflow**

IMPORTANT: These are historical reports. Verify current scripts and live game status before claiming a feature is working.