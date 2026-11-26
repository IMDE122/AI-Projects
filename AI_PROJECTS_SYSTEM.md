# AI Projects Custom System Catalog
**Generated:** 2026-11-23 | **Workspace:** /root/AI-Projects

> **Purpose:** Internal Composio-like system for our 5 projects — all agents, skills, tools, commands, and systems without external dependencies.

---

## 1. PROJECTS OVERVIEW (5 Projects)

| Project | Path | Type | Status |
|---------|------|------|--------|
| **FuturisticTerminalApp** | `/FuturisticTerminalApp/` | Android (Kotlin + Compose) | Ready for dev |
| **artemis** | `/artemis/` | Python MCP Server (Android automation) | 99% AndroidWorld |
| **OpenMontage** | `/OpenMontage/` | Python Video Pipeline (60+ skills) | Active |
| **claude-code-best-practice** | `/claude-code-best-practice/` | Reference Implementation | Complete |
| **Arcade-Hub-Project-Perfect-World** | `/Arcade-Hub-Project-Perfect-World/` | Roblox (Luau) | Memory initialized |

**Additional Workspaces:**
- `openmontage-studio/` — Full-stack video gen studio (React + Python)
- `videogen-app/` — Video gen app with .claude config
- `ECC/` — ECC framework (separate repo)

---

## 2. AGENTS (30 Total)

### Core Teams (15 Agents)

| Team | Command | Agents | Purpose |
|------|---------|--------|---------|
| **CodeForce** | `/dev` | Architect, Coder, Debugger, Tester | Full dev cycle |
| **PixelCrew** | `/design` | UI Designer, UX Planner, Asset Maker | UI/UX design |
| **ScoutTeam** | `/research` | Searcher, Analyst, Summarizer | Research & analysis |
| **WordSmiths** | `/content` | Writer, Editor, Translator | Content creation |
| **ShieldSquad** | `/qa` | Reviewer, Security Checker, Final Inspector | Quality assurance |

### RPI Workflow (8 Agents)

| Agent | Role | Source |
|-------|------|--------|
| product-manager | PRD creation | claude-code-best-practice |
| requirement-parser | Structured requirements | claude-code-best-practice |
| technical-cto-advisor | Technical strategy | claude-code-best-practice |
| senior-software-engineer | Implementation | claude-code-best-practice |
| code-reviewer | Code review | claude-code-best-practice |
| constitutional-validator | Principles check | claude-code-best-practice |
| documentation-analyst-writer | Documentation | claude-code-best-practice |
| ux-designer | UX design | claude-code-best-practice |

### Best Practice (5 Agents)

| Agent | Role | Source |
|-------|------|--------|
| development-workflows-research-agent | Workflow research | claude-code-best-practice |
| presentation-claude-code | Presentations | claude-code-best-practice |
| presentation-claude-gemini | Presentations | claude-code-best-practice |
| presentation-vibe-coding | Presentations | claude-code-best-practice |
| weather-agent | Dubai weather | Agent Teams |

### VideoGen (3 Agents)

| Agent | Role | Source |
|-------|------|--------|
| app-builder | Full-stack builder | videogen-app |
| video-gen-ui-designer | Video UI/UX | videogen-app |
| openmontage-integrator | OpenMontage bridge | videogen-app |

### Specialized (2 Agents)

| Agent | Role | Source |
|-------|------|--------|
| time-agent | Dubai time | Agent Teams |
| weather-agent | Dubai weather | Best Practice |

---

## 3. SKILLS (200+ Total)

### Built-in Core Skills (14)

| Skill | Purpose |
|-------|---------|
| dataviz | Charts, graphs, dashboards |
| artifact-design | HTML artifact creation |
| artifact-diagramming | SVG diagrams |
| update-config | Settings.json management |
| keybindings-help | Keyboard shortcuts |
| code-review | Code review with levels |
| simplify | Code simplification |
| fewer-permission-prompts | Permission optimization |
| loop | Recurring tasks |
| claude-api | Anthropic SDK reference |
| workflow-authoring | Workflow script writing |
| run | App execution |
| plugin-authoring | Mod creation |
| init | Project initialization |
| security-review | Security audit |

### Time/Weather (5)

| Skill | Purpose | Source |
|-------|---------|--------|
| time-fetcher | Fetch current time | Global + project |
| time-skill | Time operations | Global |
| time-svg-creator | Time SVG generation | Global + project |
| weather-fetcher | Fetch weather data | Global + project |
| weather-svg-creator | Weather SVG generation | Global + project |

### AI/Media (15)

| Skill | Purpose |
|-------|---------|
| agent-browser | Browser automation |
| ai-video-gen | AI video generation |
| avatar-video | Avatar videos |
| create-video | Video creation pipeline |
| faceswap | Face swapping |
| heygen | HeyGen integration |
| elevenlabs | ElevenLabs TTS |
| sound-effects | Sound FX generation |
| text-to-speech | TTS |
| speech-to-text | STT |
| azure-speech-to-text | Azure STT |
| azure-text-to-speech | Azure TTS |
| music | Music generation |
| acestep | ACE-Step audio |
| ltx2 | LTX video |

### Video/Animation (16)

| Skill | Purpose |
|-------|---------|
| ffmpeg | FFmpeg operations |
| flux-best-practices | Flux video |
| remotion | Remotion animations |
| remotion-best-practices | Remotion patterns |
| playwright-recording | Browser recording |
| video-edit | Video editing |
| video-download | Video downloading |
| video-translate | Video translation |
| video-understand | Video understanding |
| video_toolkit | Video utilities |
| animated-drawing | Animated drawings |
| backlot | Backlot management |
| ink-art | Ink art generation |
| reel | Reel creation |
| lottie-bodymovin | Lottie animations |

### 3D/Visualization (14)

| Skill | Purpose |
|-------|---------|
| threejs-animation | Three.js animation |
| threejs-fundamentals | Three.js basics |
| threejs-geometry | 3D geometry |
| threejs-interaction | 3D interaction |
| threejs-lighting | 3D lighting |
| threejs-loaders | Model loaders |
| threejs-materials | 3D materials |
| threejs-postprocessing | Post-processing |
| threejs-shaders | Custom shaders |
| threejs-textures | Texture handling |
| d3-viz | D3 visualizations |
| beautiful-mermaid | Mermaid diagrams |
| visual-style | Visual styling |
| framer-motion | Framer Motion |

### Design/Systems (7)

| Skill | Purpose |
|-------|---------|
| tailwind-design-system | Tailwind design system |
| vercel-composition-patterns | Vercel patterns |
| vercel-react-best-practices | Vercel React |
| web-design-guidelines | Web design |
| setup-api-key | API key setup |
| bfl-api | BFL API |
| liquid-glass-design | Liquid glass UI |

### Development Patterns (25+)

| Category | Skills |
|----------|--------|
| **Android** | android-clean-architecture, compose-multiplatform-patterns |
| **Angular** | angular-developer |
| **API** | api-connector-builder, api-design |
| **Backend** | backend-patterns, database-migrations, postgres-patterns, redis-patterns |
| **Database** | mysql-patterns, jpa-patterns, mybatis-patterns, prisma-patterns |
| **Django** | django-patterns, django-celery, django-security, django-tdd, django-verification |
| **Docker** | docker-patterns |
| **FastAPI** | fastapi-patterns |
| **Flutter/Dart** | dart-flutter-patterns, flutter-dart-code-review |
| **Go** | golang-patterns, golang-testing |
| **Java** | java-coding-standards, springboot-patterns, springboot-security, springboot-tdd, springboot-verification, quarkus-patterns, quarkus-security, quarkus-tdd, quarkus-verification |
| **Kotlin** | kotlin-patterns, kotlin-coroutines-flows, kotlin-exposed-patterns, kotlin-ktor-patterns, kotlin-testing |
| **Node/TypeScript** | typescript-patterns, nestjs-patterns, nextjs-turbopack, nuxt4-patterns, vite-patterns, nodejs-keccak256 |
| **Python** | python-patterns, python-testing, pytorch-patterns |
| **React** | react-patterns, react-performance, react-testing, react-native-patterns |
| **Rust** | rust-patterns, rust-testing |
| **Vue** | vue-patterns |

### Testing (10+)

| Skill | Purpose |
|-------|---------|
| cpp-testing | C++ testing |
| csharp-testing | C# testing |
| fsharp-testing | F# testing |
| godot-testing | Godot testing |
| kotlin-testing | Kotlin testing |
| perl-testing | Perl testing |
| rust-testing | Rust testing |
| tdd-workflow | TDD workflow |
| test-driven-development | TDD |
| playwright-recording | E2E recording |

### Specialized Domains (20+)

| Domain | Skills |
|--------|--------|
| **Healthcare** | healthcare-cdss-patterns, healthcare-emr-patterns, healthcare-eval-harness, healthcare-phi-compliance, hipaa-compliance |
| **Security** | security-bounty-hunter, security-review, security-scan, laravel-security, rails-security, django-security, springboot-security, quarkus-security |
| **Network** | network-bgp-diagnostics, network-config-validation, network-interface-health, cisco-ios-patterns, netmiko-ssh-automation |
| **ML/Ops** | ml-adoption-playbook, mle-workflow, rag-pipeline-reviewer, cost-aware-llm-pipeline, benchmark, benchmark-methodology, benchmark-optimization-loop |
| **Agent/Ops** | agent-architecture-audit, agent-eval, agent-harness-construction, agent-introspection-debugging, agent-payment-x402, agent-runtime-gateway-smoke-test, agent-security-hardening, agent-self-evaluation, agent-sort, agentic-engineering, agentic-os, autonomous-agent-harness, autonomous-loops |
| **Finance** | finance-billing-ops, customer-billing-ops, investor-materials, investor-outreach, customs-trade-compliance |
| **Legal/Compliance** | master-agreement-generator, hipaa-compliance, customs-trade-compliance |
| **Localization** | bengali-nlp, yoruba-localization-testing |
| **Content** | content-engine, article-writing, marketing-campaign, market-research, growth-log |
| **3D/Creative** | blender-motion-state-inspection, nanoclaw-repl, openclaw-persona-forge |

### OpenMontage Specific (40+ skills in .claude/skills/)

All video/animation/3D/audio skills listed above are available in OpenMontage.

---

## 4. COMMANDS (20+ Total)

### Control Commands (10)

| Command | Purpose |
|---------|---------|
| `/teams` | List all teams |
| `/scan` | Full workspace scan |
| `/auto <task>` | Scan → build team → save → run |
| `/combo <t1> <t2> <task>` | Combine teams |
| `/workspace` | Show project status |
| `/save` | Save current team |
| `/edit <team>` | Modify team |
| `/delete <team>` | Delete team |
| `/status` | Show team progress |
| `/done` | Deliver final output |

### Core Team Commands (5)

| Command | Team | Purpose |
|---------|------|---------|
| `/dev <task>` | CodeForce | Development cycle |
| `/design <task>` | PixelCrew | UI/UX design |
| `/research <topic>` | ScoutTeam | Research |
| `/content <task>` | WordSmiths | Content creation |
| `/qa <task>` | ShieldSquad | Quality assurance |

### Discovered Commands (8)

| Command | Source | Purpose |
|---------|--------|---------|
| `/time-orchestrator` | best-practice | Dubai time SVG |
| `/weather-orchestrator` | best-practice | Dubai weather SVG |
| `/rpi:plan` | best-practice | RPI planning |
| `/rpi:research` | best-practice | RPI research |
| `/rpi:implement` | best-practice | RPI implementation |
| `/animated-drawing` | OpenMontage | Animated drawing |
| `/backlot` | OpenMontage | Backlot management |
| `/ink-art` | OpenMontage | Ink art |
| `/reel` | OpenMontage | Reel creation |
| `/videogen` | videogen-app | Video generation |

---

## 5. SYSTEMS & INFRASTRUCTURE

### Hooks System (claude-code-best-practice/.claude/hooks/)
- **33 event types** in `scripts/hooks.py`
- Sound notifications for all events
- Event types: PreToolUse, PostToolUse, PostToolUseFailure, PostToolBatch, UserPromptSubmit, UserPromptExpansion, Notification, MessageDisplay, Stop, StopFailure, SubagentStart, SubagentStop, PreCompact, PostCompact, SessionStart, SessionEnd, Setup, TeammateIdle, TaskCreated, TaskCompleted, ConfigChange, WorktreeCreate, WorktreeRemove, InstructionsLoaded, Elicitation, ElicitationResult, PermissionRequest, PermissionDenied, CwdChanged, FileChanged (.env files)

### Settings System
- **Global:** `/root/AI-Projects/.claude/settings.local.json`
- **Project:** Each project has `.claude/settings.json`
- **Permissions:** Allowlist/denylist for tools
- **Auto-compact:** 80% context threshold
- **Git attribution:** Auto-added to commits/PRs

### Agent Workflows (ECC + claude-code-best-practice)
- **ECC:** `/root/AI-Projects/ECC/workflows/` + `workflows/` in skills
- **Best Practice:** `.claude/agents/workflows/`

### MCP Configs (ECC)
- `/root/AI-Projects/ECC/mcp-configs/` — Multiple MCP server configs
- `.mcp.json` — MCP configuration

### Documentation Systems
- **Project Memory:** Each project has README.md, CLAUDE.md, PROJECT_MEMORY.md, TASKS.md, CHANGELOG.md
- **Workspace Index:** `/root/AI-Projects/PROJECT_INDEX.md`
- **Codemaps:** `docs/CODEMAPS/` (via doc-updater agent)
- **Living Docs:** living-docs-governance skill

### Office System (Natural Language)
- `office start/stop/status/check/demo` — tmux-based agent office
- `wsctl.py` — Team/agent state management
- States: idle, thinking, working, reviewing, error, done

---

## 6. PROJECT-SPECIFIC CAPABILITIES

### FuturisticTerminalApp
- **Modules:** app, terminal-core, ai-agents, ui-effects, workflow-engine, plugin-system, shared
- **Build:** Gradle (assembleDebug, assembleRelease, test, connectedAndroidTest, ktlintCheck, detekt)
- **AI:** freellmapi for Codex/Claude
- **UI:** Jetpack Compose + custom Canvas

### artemis
- **MCP Tools:** mobile_run_task, mobile_manage_task, mobile_get_device_state, mobile_inspect_trace, mobile_diagnose
- **Profiles:** flash (3-5s/step), standard
- **IDE Integration:** Antigravity, Claude Code, Windsurf, Cursor, Codex, VS Code

### OpenMontage
- **60+ Skills** for video/audio/3D/AI
- **Agent System:** `.agents/` directory with custom agents
- **Creative Commands:** /animated-drawing, /backlot, /ink-art, /reel

### claude-code-best-practice
- **Reference Implementation:** Weather System (Command → Agent → Skill)
- **RPI Workflow:** /rpi:plan → /rpi:research → /rpi:implement
- **Complete Hooks/Settings/Commands/Skills reference**

### Arcade-Hub-Project-Perfect-World
- **Core:** GodAIWorldDirector, GodAIExternalBridge, FreeLLMAPIClient
- **Admin:** OwnerCommandCenter, Main.server.luau
- **Platform:** Roblox (Luau)

### openmontage-studio
- **Stack:** React + TypeScript + Python (FastAPI)
- **Android Companion:** Kotlin app
- **Full video generation pipeline**

### videogen-app
- **Similar to openmontage-studio** with .claude config

---

## 7. USAGE PATTERNS (Quick Reference)

| Task | Command/Approach |
|------|------------------|
| **Full dev cycle** | `/dev "build feature X"` |
| **UI/UX design** | `/design "create dashboard"` |
| **Research** | `/research "compare databases"` |
| **Write content** | `/content "write blog post"` |
| **Code review** | `/qa "review PR #123"` |
| **Dubai time SVG** | `/time-orchestrator` |
| **Dubai weather SVG** | `/weather-orchestrator` |
| **Plan feature** | `/rpi:plan "add auth"` |
| **Research phase** | `/rpi:research "auth patterns"` |
| **Implement** | `/rpi:implement "JWT auth"` |
| **Create video** | `/reel "product demo"` |
| **Animated drawing** | `/animated-drawing "logo reveal"` |
| **Scan workspace** | `/scan` |
| **Build custom team** | `/auto "migrate to Rust"` |

---

## 8. MEMORY SYSTEM

**Location:** `/root/AI-Projects/.claude/memory/`

**Types:**
- `user/` — User preferences, role, knowledge
- `feedback/` — Corrections, confirmations
- `project/` — Project goals, decisions, status
- `reference/` — External resource pointers

**Required per project:** README.md, CLAUDE.md, PROJECT_MEMORY.md, TASKS.md, CHANGELOG.md

---

## 9. EXTERNAL INTEGRATIONS (No Composio Needed)

### Available via Skills/Agents:
- **Web Search:** WebFetch, WebSearch tools + searcher agent
- **GitHub:** github-ops skill, gh CLI via Bash
- **APIs:** api-connector-builder, api-design skills
- **Databases:** postgres-patterns, mysql-patterns, redis-patterns
- **Cloud:** docker-patterns, kubernetes-patterns, terraform-patterns
- **ML:** pytorch-patterns, mle-workflow, rag-pipeline-reviewer
- **Video/Audio:** All OpenMontage skills (FFmpeg, Remotion, Three.js, ElevenLabs, etc.)
- **Mobile:** android-clean-architecture, react-native-patterns, flutter-dart-code-review

---

## 10. SYSTEM ARCHITECTURE (Our "Composio")

```
┌─────────────────────────────────────────────────────────────┐
│                    AI PROJECTS WORKSPACE                      │
├─────────────────────────────────────────────────────────────┤
│  5 Projects  │  30 Agents  │  200+ Skills  │  20 Commands   │
├─────────────────────────────────────────────────────────────┤
│  Core Teams (CodeForce, PixelCrew, ScoutTeam, WordSmiths,   │
│  ShieldSquad) — Instant specialist teams                    │
├─────────────────────────────────────────────────────────────┤
│  RPI Workflow (Plan → Research → Implement) — Structured    │
│  development with PM, CTO, Senior Engineer, Reviewers       │
├─────────────────────────────────────────────────────────────┤
│  Project-Specific Systems:                                  │
│  • FuturisticTerminalApp: Android terminal + AI             │
│  • artemis: Android automation via MCP                      │
│  • OpenMontage: 60+ video/3D/audio skills                   │
│  • claude-code-best-practice: Full reference impl           │
│  • Arcade-Hub: Roblox world simulation                      │
├─────────────────────────────────────────────────────────────┤
│  Infrastructure:                                            │
│  • Hooks (33 events) + Settings (perms, auto-compact)       │
│  • Office System (tmux + wsctl.py) — Agent orchestration    │
│  • Memory System (user, feedback, project, reference)       │
│  • MCP Configs (ECC) + Custom Skills                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 11. HOW TO USE THIS SYSTEM

### For Any Task:
```bash
# 1. Check what exists
/scan

# 2. Use appropriate team
/dev "task"          # Code
/design "task"       # UI/UX
/research "topic"    # Research
/content "task"      # Writing
/qa "task"           # Review

# 3. Or build custom
/auto "complex task"

# 4. Project-specific
/rpi:plan "feature"  # Structured dev
/reel "topic"        # Video
```

### For New Capabilities:
1. Check skills in `.claude/skills/` (200+ available)
2. Check agents in `.claude/agents/` (30 available)
3. Check commands in `.claude/commands/` (20+ available)
4. If missing → create new skill/agent/command using templates

---

## 12. KEY ADVANTAGES OVER COMPOSIO

| Composio | Our System |
|----------|------------|
| External API dependency | 100% local, no auth needed |
| 150+ generic tools | 200+ specialized skills + 30 agents |
| Fixed integrations | Extensible: add any skill/agent |
| Per-call costs | Zero marginal cost |
| Generic patterns | Project-specific patterns |
| No memory | Persistent memory system |
| No hooks | 33-event hook system |
| No workflows | RPI + custom workflows |
| Single-threaded | Parallel agent teams |
| Black box | Full transparency/control |

---

*This system is self-contained, extensible, and requires zero external dependencies.*