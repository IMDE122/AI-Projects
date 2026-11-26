# AI Projects Workspace

A multi-project workspace containing 5+ independent AI/ML and development projects. Each project is self-contained with its own dependencies, build system, and documentation.

## 📁 Projects Overview

| Project | Description | Platform | Status |
|---------|-------------|----------|--------|
| **FuturisticTerminalApp** | Advanced Android terminal with cyberpunk UI, Codex/Claude AI integration via freellmapi | Android (Kotlin + Jetpack Compose) | Active |
| **artemis** | Cross-app Android automation via MCP — lets AI assistants drive real phones (99%+ AndroidWorld benchmark) | Python 3.12+ / MCP | Active |
| **OpenMontage** | AI-powered video creation pipeline with 60+ skills for video, audio, 3D, AI generation | Python / Remotion / Manim / Three.js | Active |
| **claude-code-best-practice** | Reference implementation for Claude Code patterns: skills, subagents, hooks, commands | TypeScript / CLI | Reference |
| **Arcade-Hub-Project-Perfect-World** | OASIS-inspired Roblox universe with God AI World Director | Roblox (Luau) | Active |

## 🚀 Quick Start

### Prerequisites
- **Git** ≥ 2.30
- **Node.js** ≥ 20 (for OpenMontage, claude-code-best-practice)
- **Python** ≥ 3.12 (for artemis, OpenMontage)
- **Android Studio** + SDK (for FuturisticTerminalApp)
- **uv** (recommended for Python projects): `pip install uv`

### Clone and Setup
```bash
git clone https://github.com/yourusername/imde-visualization.git
cd imde-visualization

# Install root dependencies (if any)
# Each project manages its own dependencies - see project-specific READMEs
```

### Project-Specific Setup

#### 1. FuturisticTerminalApp (Android)
```bash
cd FuturisticTerminalApp
./gradlew assembleDebug
# Open in Android Studio to run on device/emulator
```

#### 2. artemis (Android Automation)
```bash
cd artemis
# Quick start (macOS/Linux)
./start.sh

# Windows PowerShell
.\start.bat

# MCP Setup for Claude Code
uv run artemis mcp --install claude
```

#### 3. OpenMontage (Video Pipeline)
```bash
cd OpenMontage
make install      # Install dependencies
make dev          # Development server
python render_demo.py  # Render demo
```

#### 4. claude-code-best-practice
```bash
cd claude-code-best-practice
# See project CLAUDE.md for usage patterns
```

#### 5. Arcade-Hub-Project-Perfect-World
```bash
cd Arcade-Hub-Project-Perfect-World
# Open in Roblox Studio
```

## 📚 Documentation

| File | Purpose |
|------|---------|
| [SETUP.md](SETUP.md) | Detailed installation and environment setup |
| [MASTER_PROMPT.md](MASTER_PROMPT.md) | Master prompt for organizing and managing projects |
| [CLAUDE.md](CLAUDE.md) | Workspace-level guidance for Claude Code |
| [AGENTS.md](AGENTS.md) | Available agents and teams |
| [TEAMS.md](TEAMS.md) | Team configurations |
| [PROJECT_INDEX.md](PROJECT_INDEX.md) | Project index and status tracking |

## 🛠️ Available Commands (via `.claude/commands/`)

### Control Commands
```bash
/scan            # Run self-scan (skills, agents, tools)
/auto <task>     # Scan → build team → save → run
/combo <t1> <t2> <task>  # Combine teams
/workspace       # Show project status
/save            # Save current team
/edit <team>     # Modify team
/delete <team>   # Delete team
/status          # Show team progress
/done            # Deliver final output
```

### Core Team Commands
```bash
/dev <task>      # CodeForce: Architect→Coder→Debugger→Tester
/design <task>   # PixelCrew: UI Designer→UX Planner→Asset Maker
/research <task> # ScoutTeam: Searcher→Analyst→Summarizer
/content <task>  # WordSmiths: Writer→Editor→Translator
/qa <task>       # ShieldSquad: Reviewer→Security→Inspector
```

### Project Commands
```bash
/time-orchestrator      # Dubai time SVG (agent-teams)
/weather-orchestrator   # Dubai weather SVG (best-practice)
/rpi:plan               # RPI development workflow
/rpi:research           # RPI research phase
/rpi:implement          # RPI implementation phase
/animated-drawing       # OpenMontage animated drawing
/backlot                # OpenMontage backlot
/ink-art                # OpenMontage ink art
/reel                   # OpenMontage reel
```

## 🤖 Available Agents (30 Total)

### Core Teams (15)
- **CodeForce**: architect, coder, debugger, tester
- **PixelCrew**: ui-designer, ux-planner, asset-maker
- **ScoutTeam**: searcher, analyst, summarizer
- **WordSmiths**: writer, editor, translator
- **ShieldSquad**: reviewer, security-checker, final-inspector

### RPI Workflow (8)
- code-reviewer, constitutional-validator, documentation-analyst-writer, product-manager, requirement-parser, senior-software-engineer, technical-cto-advisor, ux-designer

### Specialized (7)
- development-workflows-research-agent, presentation-claude-code, presentation-claude-gemini, presentation-vibe-coding, weather-agent, time-agent

## 🔧 Available Skills (60+)

### Built-in (14)
dataviz, artifact-design, artifact-diagramming, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init

### Project Skills (Consolidated to `.claude/skills/`)
- **Time/Weather**: time-fetcher, time-skill, time-svg-creator, weather-fetcher, weather-svg-creator
- **AI/Media**: agent-browser, ai-video-gen, avatar-video, create-video, faceswap, heygen, elevenlabs, sound-effects, text-to-speech, speech-to-text, azure-speech-to-text, azure-text-to-speech, music, acestep, ltx2
- **Video/Animation**: ffmpeg, flux-best-practices, remotion, remotion-best-practices, playwright-recording, video-edit, video-download, video-translate, video-understand, video_toolkit, animated-drawing, backlot, ink-art, reel, lottie-bodymovin
- **3D/Visualization**: threejs-* (10 skills), d3-viz, beautiful-mermaid, visual-style
- **Design/Systems**: tailwind-design-system, framer-motion, vercel-composition-patterns, vercel-react-best-practices, web-design-guidelines, setup-api-key, bfl-api

## 🏗️ Workspace Rules

1. **Project Isolation**: Each project in its own folder. Never cross-contaminate.
2. **Memory Files**: Every project must maintain: `README.md`, `CLAUDE.md`, `PROJECT_MEMORY.md`, `TASKS.md`, `CHANGELOG.md`
3. **Index Maintenance**: Update `PROJECT_INDEX.md` when creating/resuming/completing projects
4. **No Secrets**: Never store API keys, passwords, or tokens in project memory
5. **Inspect First**: Read existing files before making changes

## 📦 Git Commit Rules

When committing changes in any project:
- **Create separate commits per file** — do NOT bundle multiple file changes
- Each file gets its own commit with a descriptive message specific to that file's changes
- End commit messages with: `Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>`
- End PR descriptions with: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

## 📄 License

Each project may have its own license. Check individual project directories for license information.

---

**Maintained by**: IMDE Ecosystem  
**Last Updated**: 2026-11-26