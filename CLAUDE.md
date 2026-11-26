# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Workspace Overview

This is a multi-project workspace at `/root/AI-Projects` containing 5 independent projects. Each project has its own folder, CLAUDE.md, and development workflow.

**Never mix files, memory, or instructions between projects.**

---

## Projects

### 1. FuturisticTerminalApp
**Advanced Android terminal with cyberpunk UI, Codex/Claude AI integration via freellmapi**

| Aspect | Details |
|--------|---------|
| **Platform** | Android (Kotlin + Jetpack Compose) |
| **Terminal** | PTY-based terminal emulator |
| **AI Integration** | freellmapi for Codex and Claude access |
| **UI Framework** | Jetpack Compose with custom Canvas rendering |
| **Architecture** | MVVM + Clean Architecture + Multi-module |

**Structure:**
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

**Build Commands:**
```bash
./gradlew assembleDebug          # Debug build
./gradlew assembleRelease        # Release build
./gradlew test                   # Unit tests
./gradlew connectedAndroidTest   # Instrumented tests
./gradlew ktlintCheck            # Lint check
./gradlew detekt                 # Static analysis
```

**Key Principles:**
- Performance First: Terminal rendering at 60fps minimum
- Battery Conscious: Efficient background processing
- Privacy: No telemetry without consent, local-first
- Extensibility: Plugin system for everything
- Accessibility: TalkBack, high contrast, scalable text

---

### 2. artemis
**Cross-app Android automation via MCP — lets AI assistants drive real phones**

| Aspect | Details |
|--------|---------|
| **Language** | Python 3.12+ |
| **MCP Server** | Native Model Context Protocol server |
| **Benchmark** | 99%+ on AndroidWorld (100+ multi-step tasks) |
| **Execution** | Flash mode: 3–5s per step reactive loop |
| **IDE Integration** | Antigravity, Claude Code, Windsurf, Cursor, Codex, VS Code |

**Quick Start:**
```bash
# macOS/Linux
git clone https://github.com/google/artemis.git && cd artemis
./start.sh

# Windows PowerShell
git clone https://github.com/google/artemis.git
cd artemis
.\start.bat
```

**MCP Setup for Claude Code:**
```bash
uv run artemis mcp --install claude
# Installs rules to ~/.claude/rules/artemis.md
```

**Key Commands:**
```bash
uv run artemis run "Open Settings, find Battery and tell me current level" --profile flash
uv run artemis mcp --install all           # Install for all IDEs
uv run artemis mcp --generate-config codex # Manual config
uv tool install -e .                       # Global install
```

**Architecture:**
- `artemis/` — Core automation engine
- `mcp_server/` — MCP server with tools: `mobile_run_task`, `mobile_manage_task`, `mobile_get_device_state`, `mobile_inspect_trace`, `mobile_diagnose`
- `apps/` — Example applications
- `packages/` — Shared Python packages
- `tests/` — Test suites

---

### 3. OpenMontage
**AI-powered video creation pipeline with 60+ skills**

| Aspect | Details |
|--------|---------|
| **Core** | Python-based video generation pipeline |
| **Skills** | 60+ skills for video, audio, 3D, AI generation |
| **MCP** | Custom agent orchestration via `.agents/` |
| **Key Tools** | Remotion, Manim, Three.js, FFmpeg, HeyGen, ElevenLabs |

**Key Skills Available:**
- **Video Gen**: `ai-video-gen`, `create-video`, `avatar-video`, `faceswap`, `heygen`, `ltx2`
- **Animation**: `remotion`, `remotion-best-practices`, `manim-composer`, `manimce-best-practices`, `manimgl-best-practices`, `lottie-bodymovin`
- **3D/Viz**: `threejs-*` (10 skills), `d3-viz`, `beautiful-mermaid`, `framer-motion`
- **Audio**: `elevenlabs`, `text-to-speech`, `speech-to-text`, `azure-speech-to-text`, `azure-text-to-speech`, `sound-effects`, `music`, `acstep`
- **Video Tools**: `ffmpeg`, `flux-best-practices`, `video-edit`, `video-download`, `video-translate`, `video-understand`, `video_toolkit`
- **Design**: `tailwind-design-system`, `vercel-composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`, `visual-style`
- **Creative Commands**: `/animated-drawing`, `/backlot`, `/ink-art`, `/reel`

**Build/Run:**
```bash
make install          # Install dependencies
make dev              # Development server
python render_demo.py # Render demo
```

---

### 4. claude-code-best-practice
**Reference implementation for Claude Code patterns: skills, subagents, hooks, commands**

| Aspect | Details |
|--------|---------|
| **Purpose** | Best practices reference, not application code |
| **Key Demo** | Weather System: Command → Agent → Skill architecture |
| **Components** | Skills, subagents, hooks, commands, presentations |

**Key Patterns:**
- `/weather-orchestrator` → `weather-agent` (preloads `weather-fetcher`) → `weather-svg-creator`
- `/time-orchestrator` → `time-agent` (preloads `time-fetcher`) → `time-svg-creator`
- Agent skills (preloaded via `skills:` field) vs Skills (invoked via `Skill` tool)

**RPI Development Workflow:**
```bash
/rpi:plan      # Product Manager → Requirement Parser → Technical CTO Advisor
/rpi:research  # Research phase with web search
/rpi:implement # Senior Engineer → Code Reviewer → Constitutional Validator
```

---

### 5. Arcade-Hub-Project-Perfect-World
**OASIS-inspired Roblox universe with God AI World Director**

| Aspect | Details |
|--------|---------|
| **Platform** | Roblox (Luau) |
| **Core Systems** | GodAIWorldDirector, GodAIExternalBridge, FreeLLMAPIClient |
| **Status** | Project memory initialized; live systems need verification |

**Key Files:**
- `GodAIWorldDirector.luau` — Main world simulation
- `GodAIExternalBridge.luau` — External API bridge
- `FreeLLMAPIClient.luau` — LLM API client
- `OwnerCommandCenter.luau` — Admin controls
- `Main.server.luau` — Server entry point

---

## Workspace-Level Commands (Registered in .claude/commands/)

### Control Commands
```bash
/teams           # List all teams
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

### Discovered Project Commands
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

---

## Available Agents (30 Total)

### Core Teams (15)
- **CodeForce**: architect, coder, debugger, tester
- **PixelCrew**: ui-designer, ux-planner, asset-maker
- **ScoutTeam**: searcher, analyst, summarizer
- **WordSmiths**: writer, editor, translator
- **ShieldSquad**: reviewer, security-checker, final-inspector

### RPI Workflow (8)
- code-reviewer, constitutional-validator, documentation-analyst-writer, product-manager, requirement-parser, senior-software-engineer, technical-cto-advisor, ux-designer

### Best Practice (5)
- development-workflows-research-agent, presentation-claude-code, presentation-claude-gemini, presentation-vibe-coding, weather-agent

### Agent Teams (2)
- time-agent, weather-agent

---

## Available Skills (60+)

### Built-in (14)
dataviz, artifact-design, artifact-diagramming, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review

### Project Skills (Consolidated to .claude/skills/)
- **Time/Weather**: time-fetcher, time-skill, time-svg-creator, weather-fetcher, weather-svg-creator
- **AI/Media**: agent-browser, ai-video-gen, avatar-video, create-video, faceswap, heygen, elevenlabs, sound-effects, text-to-speech, speech-to-text, azure-speech-to-text, azure-text-to-speech, music, acestep, ltx2
- **Video/Animation**: ffmpeg, flux-best-practices, remotion, remotion-best-practices, playwright-recording, video-edit, video-download, video-translate, video-understand, video_toolkit, animated-drawing, backlot, ink-art, reel, lottie-bodymovin
- **3D/Visualization**: threejs-animation, threejs-fundamentals, threejs-geometry, threejs-interaction, threejs-lighting, threejs-loaders, threejs-materials, threejs-postprocessing, threejs-shaders, threejs-textures, d3-viz, beautiful-mermaid, visual-style
- **Design/Systems**: tailwind-design-system, framer-motion, vercel-composition-patterns, vercel-react-best-practices, web-design-guidelines, setup-api-key, bfl-api
- **Presentation**: presentation, presentation-structure, presentation-styling, vibe-to-agentic-framework

---

## Workspace Rules

1. **Project Isolation**: Each project in its own folder. Never cross-contaminate.
2. **Memory Files**: Every project must maintain: README.md, CLAUDE.md, PROJECT_MEMORY.md, TASKS.md, CHANGELOG.md
3. **Index Maintenance**: Update `/root/AI-Projects/PROJECT_INDEX.md` when creating/resuming/completing projects
4. **No Secrets**: Never store API keys, passwords, or tokens in project memory
5. **Inspect First**: Read existing files before making changes

---

## Natural Language Commands

When asked to:
- **List projects**: Inspect project folders and summarize from PROJECT_INDEX.md
- **Create new project**: Create folder + 5 required files (README, CLAUDE, PROJECT_MEMORY, TASKS, CHANGELOG)
- **Resume project**: Read its memory, tasks, changelog, README before continuing
- **Save progress**: Update project's memory, tasks, changelog, and PROJECT_INDEX.md
- **Show status**: Summarize completed work, current state, blockers, next steps

---

## Git Commit Rules

When committing changes in any project:
- **Create separate commits per file** — do NOT bundle multiple file changes
- Each file gets its own commit with a descriptive message specific to that file's changes
- End commit messages with: `Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>`
- End PR descriptions with: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

---

## Quick Reference

| Task | Command |
|------|---------|
| Full workspace scan | `/scan` |
| List all teams | `/teams` |
| Build & run custom team | `/auto <task>` |
| CodeForce on a task | `/dev <task>` |
| Research something | `/research <topic>` |
| Design UI/UX | `/design <task>` |
| QA review | `/qa <task>` |
| Show workspace status | `/workspace` |
| Dubai time SVG | `/time-orchestrator` |
| Dubai weather SVG | `/weather-orchestrator` |
| RPI plan | `/rpi:plan <feature>` |
| OpenMontage reel | `/reel <topic>` |

---

## Agent Office Rules

**OFFICE RULES (apply to every task I give):**
1. When I give any task, FIRST run: `office start`
2. Then run: `wsctl.py team <Team> <Agent:Role> ...` for the agents you will use (match the team to the task).
3. Before an agent starts: `wsctl.py state <Agent> working "<task>"` (use thinking, reviewing, or error when that is really the case).
4. When agents talk to each other: `wsctl.py chat <A> <B> "<msg>"`
5. When work is passed on: `wsctl.py handoff <From> <To> "<msg>"`
5. When an agent finishes: `wsctl.py state <Agent> done "<result>"`
6. When the whole task is done: set unused agents to idle, show the final result, and tell me what is done, what is not, and what is next.
7. Never report a state that isn't true. If the office can't start, tell me why and continue the work anyway.

**Office Commands:**
- `office start` — Start office in tmux split (top=office, bottom=shell)
- `office demo` — Run demo mode (fake agents working)
- `office stop` — Stop the office
- `office check` — Test color support (truecolor/256/16)
- `office status` — Show office status and current state.json

**wsctl.py Commands:**
- `wsctl.py team <Team> <Agent:Role> ...` — Set team and agents
- `wsctl.py state <Agent> <state> "<task>"` — Update agent state (idle|thinking|working|reviewing|error|done)
- `wsctl.py chat <AgentA> <AgentB> "<message>"` — Agents chat
- `wsctl.py handoff <From> <To> "<message>"` — Handoff work
- `wsctl.py reset` — Reset state