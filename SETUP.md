# Setup Guide - AI Projects Workspace

Complete installation and configuration guide for all projects in this workspace.

## 📋 Prerequisites Overview

| Tool | Version | Required For | Install Command |
|------|---------|--------------|-----------------|
| Git | ≥ 2.30 | All projects | `apt install git` / `brew install git` |
| Node.js | ≥ 20 LTS | OpenMontage, claude-code-best-practice | `fnm install 20` / `nvm install 20` |
| Python | ≥ 3.12 | artemis, OpenMontage | `pyenv install 3.12` / `apt install python3.12` |
| uv | Latest | Python projects | `pip install uv` |
| Android Studio | Latest | FuturisticTerminalApp | Download from developer.android.com |
| JDK | 17/21 | FuturisticTerminalApp | `sdk install java 21.0.2-tem` |
| Gradle | Wrapper | FuturisticTerminalApp | Included in project |
| Docker | Latest | Optional (containerized dev) | `curl -fsSL https://get.docker.com \| sh` |

---

## 🎯 Project-Specific Setup

### 1. FuturisticTerminalApp (Android Terminal)

**Location**: `/FuturisticTerminalApp/`

#### Requirements
- Android Studio Ladybug (2024.2.1+) or later
- JDK 21 (Temurin recommended)
- Android SDK API 34+
- Device/Emulator with API 24+

#### Installation
```bash
cd FuturisticTerminalApp

# Verify Gradle wrapper
./gradlew --version

# Debug build
./gradlew assembleDebug

# Release build (requires signing config in local.properties)
./gradlew assembleRelease

# Run tests
./gradlew test
./gradlew connectedAndroidTest

# Lint & static analysis
./gradlew ktlintCheck
./gradlew detekt
```

#### Configuration
Create `local.properties` in `FuturisticTerminalApp/`:
```properties
sdk.dir=/path/to/Android/Sdk
# For release builds:
# storeFile=../keystore.jks
# storePassword=****
# keyAlias=****
# keyPassword=****
```

#### freellmapi Setup (AI Integration)
```bash
# The app uses freellmapi for Codex/Claude access
# Configure in app/src/main/res/values/api_keys.xml (not committed)
<string name="freellmapi_base_url">https://your-freellmapi-instance.com</string>
<string name="freellmapi_key">your-api-key</string>
```

---

### 2. artemis (Android Automation via MCP)

**Location**: `/artemis/`

#### Quick Start (Recommended)
```bash
cd artemis

# macOS/Linux - Automated setup
./start.sh

# Windows PowerShell
.\start.bat
```

#### Manual Installation
```bash
cd artemis

# Install uv if not present
pip install uv

# Create virtual environment
uv venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install in development mode
uv pip install -e ".[dev]"

# Or global install
uv tool install -e .
```

#### MCP Server Setup
```bash
# Install MCP config for Claude Code
uv run artemis mcp --install claude

# Install for all supported IDEs
uv run artemis mcp --install all

# Generate config for manual setup (Codex, etc.)
uv run artemis mcp --generate-config codex
```

#### Running Tasks
```bash
# Flash mode (3-5s per step)
uv run artemis run "Open Settings, find Battery and tell me current level" --profile flash

# Standard mode
uv run artemis run "Take a screenshot and describe what you see"

# List available profiles
uv run artemis profiles
```

#### Device Setup
```bash
# Enable USB debugging on Android device
# Connect via USB or TCP/IP
adb devices

# For TCP/IP (same WiFi):
adb tcpip 5555
adb connect <device-ip>:5555
```

---

### 3. OpenMontage (AI Video Pipeline)

**Location**: `/OpenMontage/`

#### Installation
```bash
cd OpenMontage

# Install system dependencies (Ubuntu/Debian)
sudo apt update && sudo apt install -y \
    ffmpeg \
    python3.12-venv \
    python3.12-dev \
    build-essential \
    libgl1-mesa-glx \
    libglib2.0-0

# macOS
brew install ffmpeg python@3.12

# Create virtual environment
python3.12 -m venv .venv
source .venv/bin/activate

# Install Python dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Install Node dependencies (for Remotion)
cd remotion-composer && npm install && cd ..

# Install Playwright browsers (for video understanding)
playwright install chromium
```

#### Development Server
```bash
# Start dev server
make dev

# Or manually:
python -m openmontage.server

# Render demo
python render_demo.py
```

#### Environment Configuration
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
# Edit .env with your API keys:
# OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...
# HEYGEN_API_KEY=...
# ELEVENLABS_API_KEY=...
# PEXELS_API_KEY=...
# GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json
```

#### Skills System
```bash
# List available skills
ls .claude/skills/

# Skills are auto-loaded from .claude/skills/
# Custom skills go in .agents/skills/
```

---

### 4. claude-code-best-practice (Reference Patterns)

**Location**: `/claude-code-best-practice/`

#### Installation
```bash
cd claude-code-best-practice

# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test
```

#### Usage
This is a **reference implementation** - not an application. It demonstrates:
- Skill architecture (`/weather-orchestrator` → `weather-agent` → `weather-svg-creator`)
- Subagent patterns
- Hook configurations
- Slash commands
- RPI workflow (`/rpi:plan`, `/rpi:research`, `/rpi:implement`)

#### Key Commands
```bash
# Weather demo (requires weather-fetcher skill)
/weather-orchestrator

# Time demo
/time-orchestrator

# RPI workflow
/rpi:plan "Add new feature"
/rpi:research "Topic to research"
/rpi:implement "Feature to implement"
```

---

### 5. Arcade-Hub-Project-Perfect-World (Roblox)

**Location**: `/Arcade-Hub-Project-Perfect-World/`

#### Setup
```bash
cd Arcade-Hub-Project-Perfect-World

# Open in Roblox Studio
# File → Open → Select this folder

# Key files to review:
# - GodAIWorldDirector.luau (main simulation)
# - GodAIExternalBridge.luau (external API)
# - FreeLLMAPIClient.luau (LLM client)
# - OwnerCommandCenter.luau (admin controls)
# - Main.server.luau (entry point)
```

#### Configuration
Create `ServerScriptService/Config.lua` (not committed):
```lua
return {
    FreeLLMAPI = {
        BaseUrl = "https://your-freellmapi.com",
        ApiKey = "your-key"
    },
    WorldSettings = {
        -- World configuration
    }
}
```

---

## 🔐 Environment Variables & Secrets

### Root Level (Optional)
Create `.env` in workspace root for cross-project settings:
```bash
# .env (NOT committed - add to .gitignore)
FREE_LLMAPI_BASE_URL=https://your-instance.com
FREE_LLMAPI_KEY=your-key
GITHUB_TOKEN=ghp_xxx  # For gh CLI
```

### Per-Project .env Files
Each project should have its own `.env` (copy from `.env.example`):
```
Project/.env.example  →  Project/.env  (edit with your keys)
```

### Never Commit
- `.env`, `.env.local`, `.env.*.local`
- `*.key`, `*.pem`, `*.crt`
- Service account JSON files
- Keystore files

---

## 🐳 Docker Development (Optional)

### Unified Dev Container
```dockerfile
# .devcontainer/Dockerfile
FROM mcr.microsoft.com/devcontainers/base:ubuntu-24.04

# Install tools
RUN apt-get update && apt-get install -y \
    git curl wget unzip \
    openjdk-21-jdk \
    python3.12 python3.12-venv \
    nodejs npm \
    ffmpeg \
    android-sdk

# Install uv
RUN pip install uv

# Install fnm (Node version manager)
RUN curl -fsSL https://fnm.vercel.app/install | bash
```

### docker-compose.yml
```yaml
version: '3.8'
services:
  dev:
    build: .
    volumes:
      - .:/workspace
    working_dir: /workspace
    tty: true
```

---

## ✅ Verification Checklist

After setup, verify each project:

### FuturisticTerminalApp
- [ ] `./gradlew assembleDebug` succeeds
- [ ] App installs on device/emulator
- [ ] Terminal opens and accepts input
- [ ] AI integration connects (if configured)

### artemis
- [ ] `uv run artemis --help` works
- [ ] `adb devices` shows your device
- [ ] `uv run artemis run "test" --profile flash` completes
- [ ] MCP config installed: `cat ~/.claude/rules/artemis.md`

### OpenMontage
- [ ] `make dev` starts server (port 8000)
- [ ] `python render_demo.py` produces output
- [ ] Skills load: `ls .claude/skills/` shows 60+ skills
- [ ] Remotion compiles: `cd remotion-composer && npm run build`

### claude-code-best-practice
- [ ] `npm test` passes
- [ ] Commands work: `/weather-orchestrator` in Claude Code

### Arcade-Hub
- [ ] Opens in Roblox Studio without errors
- [ ] Scripts load: Check Output window for errors

---

## 🔧 Troubleshooting

### Common Issues

#### "Command not found: uv"
```bash
pip install uv
# Or: curl -LsSf https://astral.sh/uv/install.sh | sh
```

#### "Gradle wrapper not found"
```bash
cd FuturisticTerminalApp
gradle wrapper --gradle-version 8.5
```

#### "Python version mismatch"
```bash
# Use pyenv/fnm to manage versions
pyenv local 3.12.7
fnm use 20
```

#### "Node modules missing"
```bash
cd OpenMontage/remotion-composer
rm -rf node_modules package-lock.json
npm install
```

#### "adb device not found"
```bash
adb kill-server
adb start-server
adb devices
# Check USB debugging is ON
# Try: adb usb / adb tcpip 5555
```

#### "MCP server not starting"
```bash
# Check Claude Code MCP config
cat ~/.claude/rules/artemis.md
# Verify artemis is in PATH
which artemis
# Or use full path: uv run --from /path/to/artemis artemis mcp --install claude
```

#### Large file errors on commit
```bash
# Check .gitignore is working
git status --ignored
# Remove accidentally tracked large files
git rm --cached large-file.mp4
```

---

## 📦 Dependency Management

### Python (uv)
```bash
# Add dependency
uv add package-name

# Add dev dependency
uv add --dev pytest

# Lock dependencies
uv lock

# Sync environment
uv sync
```

### Node.js (npm)
```bash
# Add dependency
npm install package-name

# Add dev dependency
npm install -D package-name

# Update
npm update
```

### Android (Gradle)
```bash
# Update dependencies in build.gradle.kts
# Run:
./gradlew dependencies --configuration releaseRuntimeClasspath
```

---

## 🔄 Updating Projects

### Pull Latest Changes
```bash
git pull origin main

# Update submodules (if any)
git submodule update --init --recursive
```

### Update Dependencies
```bash
# Python
cd artemis && uv lock --upgrade
cd OpenMontage && uv lock --upgrade

# Node
cd OpenMontage/remotion-composer && npm update
cd claude-code-best-practice && npm update

# Android
./gradlew dependencyUpdates
```

---

## 📁 Directory Structure After Setup

```
AI-Projects/
├── .gitignore                 # Root ignore rules
├── README.md                  # This overview
├── SETUP.md                   # This file
├── MASTER_PROMPT.md           # Organization guide
├── CLAUDE.md                  # Workspace guidance
├── AGENTS.md                  # Agent registry
├── TEAMS.md                   # Team configs
├── PROJECT_INDEX.md           # Project tracker
├── .claude/                   # Shared Claude config
│   ├── commands/              # Slash commands
│   ├── skills/                # Shared skills
│   ├── agents/                # Shared agents
│   └── settings.json          # Permissions
├── FuturisticTerminalApp/     # Android terminal
├── artemis/                   # Android automation
├── OpenMontage/               # Video pipeline
├── claude-code-best-practice/ # Reference patterns
├── Arcade-Hub-Project-Perfect-World/  # Roblox world
└── [other projects...]
```

---

## 🆘 Getting Help

| Issue | Resource |
|-------|----------|
| Build failures | Check project's `CHANGELOG.md` and `BUILD.md` |
| Configuration | Project's `CLAUDE.md` and `.env.example` |
| MCP/agents | `.claude/commands/` and `.claude/agents/` |
| Skills | `.claude/skills/` and project's `.agents/skills/` |
| General | `/scan` command in Claude Code |

---

**Last Updated**: 2026-11-26  
**Maintainer**: IMDE Ecosystem