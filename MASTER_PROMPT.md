# MASTER PROMPT - AI Projects Workspace Organization Guide

**Purpose**: This document is the canonical reference for understanding, navigating, and working with the AI Projects workspace. It ensures consistency across all interactions and prevents accidental modification or destruction of existing work.

---

## 🎯 MASTER PROMPT (Copy-Paste for New Sessions)

> You are working in the **AI Projects Workspace** at `/root/AI-Projects` — a multi-project repository containing 5+ independent projects. Each project is self-contained with its own folder, CLAUDE.md, dependencies, and build system.
>
> **CRITICAL RULES**:
> 1. **PROJECT ISOLATION**: Never mix files, memory, or instructions between projects. Each project in its own folder.
> 2. **READ FIRST**: Always read existing files (CLAUDE.md, README.md, PROJECT_MEMORY.md, TASKS.md, CHANGELOG.md) before making ANY changes.
> 3. **NO DESTRUCTION**: Never delete, overwrite, or refactor existing code without explicit user request. Preserve all history.
> 4. **MEMORY PERSISTENCE**: Update project memory files (PROJECT_MEMORY.md, TASKS.md, CHANGELOG.md, PROJECT_INDEX.md) after completing work.
> 5. **SEPARATE COMMITS**: One commit per file changed. No bundling. End with `Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>`
> 6. **SKILLS FIRST**: Check for and invoke relevant skills BEFORE any response or action (including clarifying questions).
> 7. **ENVIRONMENT**: This workspace uses `.claude/` for shared config, `.agents/` for agent definitions, and project-level `.claude/` for project-specific config.
>
> **Projects**:
> - `FuturisticTerminalApp/` - Android terminal (Kotlin/Compose)
> - `artemis/` - Android automation via MCP (Python)
> - `OpenMontage/` - AI video pipeline (Python/Remotion/Manim)
> - `claude-code-best-practice/` - Reference patterns (TypeScript)
> - `Arcade-Hub-Project-Perfect-World/` - Roblox world (Luau)
> - Plus: AI-Trending-Social-Mobile-Pipeline, ECC, imde-vidgen-*, videogen-app, vidgen-*, openmontage-studio, docs, skills
>
> **Available Commands**: `/scan`, `/teams`, `/auto`, `/combo`, `/workspace`, `/save`, `/edit`, `/delete`, `/status`, `/done`, `/dev`, `/design`, `/research`, `/content`, `/qa`, `/time-orchestrator`, `/weather-orchestrator`, `/rpi:plan`, `/rpi:research`, `/rpi:implement`, `/animated-drawing`, `/backlot`, `/ink-art`, `/reel`
>
> **Before responding**: Check for applicable skills, read relevant CLAUDE.md files, understand the task context.

---

## 📂 WORKSPACE ARCHITECTURE

```
AI-Projects/                          ← Root workspace (Git repo)
├── .git/                             ← Git history
├── .gitignore                        ← Root ignore rules (large media, builds, secrets)
├── README.md                         ← Project overview (this workspace)
├── SETUP.md                          ← Installation guide
├── MASTER_PROMPT.md                  ← This file (organization guide)
├── CLAUDE.md                         ← Workspace-level Claude guidance
├── AGENTS.md                         ← Agent registry (30 agents)
├── TEAMS.md                          ← Team configurations (5 core teams)
├── PROJECT_INDEX.md                  ← Project tracker & status
├── FREE_LLM_API_SETUP.md             ← freellmapi configuration
├── trending-to-social-pipeline.md    ← Pipeline documentation
├── security-review-demo.md           ← Security review example
├── skills-lock.json                  ← Skill version lock
├── check_ids.py / check_ids2.py      ← Utility scripts
├── .claude/                          ← SHARED workspace config
│   ├── commands/                     ← Slash commands (19+)
│   ├── skills/                       ← Shared skills (60+)
│   ├── agents/                       ← Shared agent definitions
│   ├── settings.json                 ← Permissions & hooks
│   ├── keybindings.json              ← Key bindings
│   └── memory/                       ← Cross-project memory
├── .agents/                          ← Agent system definitions
│   └── skills/                       ← Agent-specific skills
├── skills/                           ← Legacy skills location
│
├── FuturisticTerminalApp/            ← PROJECT 1: Android Terminal
│   ├── .git/                         ← Own git history (submodule-ready)
│   ├── .gitignore                    ← Android/Gradle ignores
│   ├── CLAUDE.md                     ← Project guidance
│   ├── README.md                     ← Project docs
│   ├── PROJECT_MEMORY.md             ← Persistent memory
│   ├── TASKS.md                      ← Task tracking
│   ├── CHANGELOG.md                  ← Change history
│   ├── app/                          ← Main app module
│   ├── terminal-core/                ← Terminal engine
│   ├── ai-agents/                    ← AI clients (Codex, Claude, freellmapi)
│   ├── ui-effects/                   ← Neon, particle, holographic effects
│   ├── workflow-engine/              ← Multi-agent orchestration
│   ├── plugin-system/                ← Plugin architecture
│   └── shared/                       ← Utilities, constants
│
├── artemis/                          ← PROJECT 2: Android Automation
│   ├── .git/                         ← Own git history
│   ├── .gitignore                    ← Python/IDE ignores
│   ├── CLAUDE.md / AGENT_GUIDE.md    ← Project guidance
│   ├── start.sh / start.bat          ← Quick start scripts
│   ├── artemis/                      ← Core automation engine
│   ├── mcp_server/                   ← MCP server (5 tools)
│   ├── apps/                         ← Example applications
│   ├── packages/                     ← Shared Python packages
│   └── tests/                        ← Test suites
│
├── OpenMontage/                      ← PROJECT 3: Video Pipeline
│   ├── .git/                         ← Own git history
│   ├── .gitignore                    ← Comprehensive ignores
│   ├── CLAUDE.md / AGENT_GUIDE.md    ← Project guidance (MANDATORY READ)
│   ├── Makefile                      ← Build commands
│   ├── requirements.txt              ← Python deps
│   ├── .env.example                  ← Env template
│   ├── .claude/skills/               ← 60+ video/AI/3D skills
│   ├── .agents/                      ← Custom agent orchestration
│   ├── remotion-composer/            ← Remotion React app
│   ├── pipeline/                     ← Video generation pipeline
│   ├── projects/                     ← Generated projects (ignored)
│   ├── corpus/                       ← Media corpus (ignored)
│   └── output/                       ← Render output (ignored)
│
├── claude-code-best-practice/        ← PROJECT 4: Reference Patterns
│   ├── .gitignore                    ← Minimal ignores
│   ├── CLAUDE.md                     ← Patterns documentation
│   ├── package.json                  ← Node deps
│   ├── .claude/commands/             ← Demo commands
│   ├── .claude/agents/               ← Demo agents (5)
│   ├── .claude/skills/               ← Demo skills
│   ├── presentation/                 ← Slide decks (3 presentations)
│   └── references/                   ← Skill references
│
├── Arcade-Hub-Project-Perfect-World/ ← PROJECT 5: Roblox World
│   ├── GodAIWorldDirector.luau       ← Main simulation
│   ├── GodAIExternalBridge.luau      ← External API bridge
│   ├── FreeLLMAPIClient.luau         ← LLM client
│   ├── OwnerCommandCenter.luau       ← Admin controls
│   ├── Main.server.luau              ← Entry point
│   └── [other .luau files]
│
├── AI-Trending-Social-Mobile-Pipeline/  ← Additional project
├── ECC/                              ← Additional project
├── imde-vidgen-v2.3-updater/         ← VidGen versions
├── imde-vidgen-v22/
├── imde-vidgen-v3.0-updater/
├── imde-vidgen-v3.0/
├── openmontage-studio/               ← OpenMontage Studio UI
├── videogen-app/                     ← Video generation app
├── vidgen-compound-interest/         ← Compound interest demo
├── vidgen-output/                    ← Generated videos (ignored)
├── docs/                             ← Documentation
├── downloads/                        ← Downloads (ignored)
├── temp/                             ← Temp files (ignored)
├── uploads/                          ← Uploads (ignored)
└── view-screenshots.html             ← Screenshot viewer
```

---

## 🔑 KEY PRINCIPLES (NON-NEGOTIABLE)

### 1. PROJECT ISOLATION
```
✅ DO: Work within one project folder at a time
✅ DO: Read that project's CLAUDE.md first
✅ DO: Use project-specific commands/config
❌ DON'T: Copy files between projects without explicit request
❌ DON'T: Apply one project's patterns to another blindly
❌ DON'T: Share memory/state between projects
```

### 2. MEMORY MANAGEMENT
Every project MUST maintain these 5 files:
| File | Purpose | Update When |
|------|---------|-------------|
| `README.md` | Project overview | Structure changes |
| `CLAUDE.md` | Claude guidance | New patterns/rules |
| `PROJECT_MEMORY.md` | Persistent context | Significant learnings |
| `TASKS.md` | Task tracking | Task start/complete |
| `CHANGELOG.md` | Change history | Every commit |

**Root workspace also maintains**: `PROJECT_INDEX.md` (project status tracker)

### 3. GIT DISCIPLINE
```
# Per-file commits (mandatory)
git add FuturisticTerminalApp/app/src/main/java/.../MainActivity.kt
git commit -m "Fix terminal rendering: handle ANSI escape sequences

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

git add FuturisticTerminalApp/terminal-core/src/.../Renderer.kt
git commit -m "Optimize renderer: reduce frame allocation

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

### 4. SKILLS-FIRST APPROACH
```
User asks → Check skills → Invoke skill → Follow skill → Respond
```
**Never** respond, explore, or clarify before checking/invoking applicable skills.

### 5. SECRETS PROTECTION
```
✅ .env.example (committed - template)
✅ .env.local (ignored - local overrides)
❌ .env (ignored - actual secrets)
❌ *.key, *.pem, service-account.json (ignored)
```

---

## 🛠️ WORKING WITH PROJECTS

### Starting Work on a Project
```bash
# 1. Navigate to project
cd /root/AI-Projects/FuturisticTerminalApp

# 2. Read guidance (MANDATORY)
cat CLAUDE.md
cat PROJECT_MEMORY.md
cat TASKS.md
cat CHANGELOG.md

# 3. Check git status
git status

# 4. Run project health check
./gradlew assembleDebug  # or make test, npm test, etc.
```

### Resuming Work
```bash
# 1. Pull latest
git pull origin main

# 2. Read memory files
cat PROJECT_MEMORY.md
cat TASKS.md

# 3. Check PROJECT_INDEX.md at root for cross-project status
cat /root/AI-Projects/PROJECT_INDEX.md
```

### Completing Work
```bash
# 1. Update project memory
# Edit PROJECT_MEMORY.md, TASKS.md, CHANGELOG.md

# 2. Update root index
# Edit /root/AI-Projects/PROJECT_INDEX.md

# 3. Commit per-file
git add FuturisticTerminalApp/PROJECT_MEMORY.md
git commit -m "Update project memory: completed terminal ANSI support

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

git add FuturisticTerminalApp/TASKS.md
git commit -m "Update tasks: mark ANSI support complete

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

# 4. Push
git push origin main
```

---

## 🤖 AGENT & TEAM SYSTEM

### Core Teams (Use `/dev`, `/design`, `/research`, `/content`, `/qa`)
| Team | Agents | Use For |
|------|--------|---------|
| **CodeForce** | architect, coder, debugger, tester | Implementation, bugs, features |
| **PixelCrew** | ui-designer, ux-planner, asset-maker | UI/UX, design, assets |
| **ScoutTeam** | searcher, analyst, summarizer | Research, analysis, docs |
| **WordSmiths** | writer, editor, translator | Content, docs, localization |
| **ShieldSquad** | reviewer, security-checker, final-inspector | Code review, security, QA |

### Office Commands (Agent Orchestration)
```bash
office start                    # Start tmux office
wsctl.py team CodeForce architect coder debugger tester
wsctl.py state architect working "Design terminal renderer"
wsctl.py chat architect coder "Use Jetpack Compose Canvas"
wsctl.py handoff architect coder "Renderer design complete"
wsctl.py state coder done "Renderer implemented"
office stop
```

### RPI Workflow (Structured Development)
```bash
/rpi:plan "Add plugin system"      # PM → Parser → CTO → Plan
/rpi:research "Plugin architectures"  # Research phase
/rpi:implement "Plugin system"     # Engineer → Reviewer → Validator
```

---

## 🎯 SKILLS SYSTEM

### Invocation Pattern
```bash
# In conversation: "Use the brainstorming skill"
# Or: Skill tool with skill name
Skill("brainstorming", "How to organize multi-project workspace")
```

### Skill Categories
| Category | Skills | Location |
|----------|--------|----------|
| **Built-in** | 14 core skills | `.claude/skills/` (symlinked) |
| **Time/Weather** | time-fetcher, weather-fetcher, *-svg-creator | `.claude/skills/` |
| **AI/Media** | ai-video-gen, elevenlabs, heygen, faceswap... | `.claude/skills/` |
| **Video/Animation** | remotion, manim-*, ffmpeg, lottie... | `.claude/skills/` |
| **3D/Viz** | threejs-* (10), d3-viz, beautiful-mermaid | `.claude/skills/` |
| **Design** | tailwind-design-system, vercel-*, framer-motion | `.claude/skills/` |
| **Project-specific** | Each project's `.claude/skills/` or `.agents/skills/` | Per project |

---

## 📋 COMMON WORKFLOWS

### Adding a New Project
```bash
# 1. Create folder structure
mkdir -p NewProject/{src,tests,docs}
cd NewProject

# 2. Create 5 required memory files
cat > README.md << 'EOF'
# NewProject
Description...
EOF

cat > CLAUDE.md << 'EOF'
# NewProject Guidance
Project-specific rules...
EOF

cat > PROJECT_MEMORY.md << 'EOF'
# Project Memory
Initial context...
EOF

cat > TASKS.md << 'EOF'
# Tasks
- [ ] Setup
- [ ] First feature
EOF

cat > CHANGELOG.md << 'EOF'
# Changelog
## [Unreleased]
- Initial setup
EOF

# 3. Add .gitignore (copy from similar project)
# 4. Initialize git (or add as submodule)
git init
git add .
git commit -m "Initial commit: NewProject structure

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

# 5. Update root PROJECT_INDEX.md
# Edit /root/AI-Projects/PROJECT_INDEX.md
```

### Cross-Project Reference (Read-Only)
```bash
# Reference another project's patterns (read only)
cat ../OpenMontage/.claude/skills/remotion-best-practices/skill.md
cat ../FuturisticTerminalApp/CLAUDE.md

# NEVER write to another project's folder
```

### Sharing Utilities (Explicit)
```bash
# If utility truly shared, add to root with clear ownership
# Document in both projects' CLAUDE.md
```

---

## 🚫 PROTECTION RULES (What NOT to Do)

| Action | Why Forbidden | Alternative |
|--------|---------------|-------------|
| Delete project folders | Destroys work | Archive: `git mv Project Project-archived-YYYYMMDD` |
| Overwrite CLAUDE.md | Loses project context | Append/update sections |
| Mix project dependencies | Breaks builds | Each project manages own deps |
| Commit secrets | Security breach | Use `.env.example` + local `.env` |
| Bundle commits | Loses history | One file = one commit |
| Skip skill check | Misses best practices | Always `Skill()` first |
| Modify other projects | Cross-contamination | Work in one project at a time |
| Remove .gitignore entries | Pollutes repo | Add more specific ignores |
| Force push | Loses history | Regular push, resolve conflicts |

---

## 🔍 HEALTH CHECKS

### Pre-Commit (Run in Project)
```bash
# FuturisticTerminalApp
./gradlew ktlintCheck detekt test

# artemis
uv run pytest tests/
uv run ruff check .
uv run mypy .

# OpenMontage
make test
cd remotion-composer && npm run lint

# claude-code-best-practice
npm test
npm run lint

# Root workspace
git status --ignored  # Verify .gitignore working
```

### Post-Clone Verification
```bash
cd /root/AI-Projects

# Check all projects have required files
for p in FuturisticTerminalApp artemis OpenMontage claude-code-best-practice Arcade-Hub-Project-Perfect-World; do
  echo "=== $p ==="
  ls -la "$p"/{README.md,CLAUDE.md,PROJECT_MEMORY.md,TASKS.md,CHANGELOG.md} 2>/dev/null || echo "MISSING FILES"
done

# Verify .gitignore excludes large files
git status --ignored | grep -E "\.(mp4|mp3|wav|apk|aab)$" && echo "LARGE FILES TRACKED!" || echo "OK"
```

---

## 📝 TEMPLATES

### PROJECT_MEMORY.md Template
```markdown
# Project Memory: [Project Name]

## Context
- **Goal**: [Primary objective]
- **Stack**: [Tech stack]
- **Constraints**: [Limitations, requirements]

## Key Decisions
- [Date]: [Decision] — [Rationale]

## Learnings
- [Date]: [Insight] — [Source]

## Blockers
- [ ] [Blocker] — [Owner] — [Since]

## Next Steps
1. [Immediate]
2. [Short-term]
3. [Long-term]
```

### TASKS.md Template
```markdown
# Tasks: [Project Name]

## Active
- [ ] **Task Name** — [Description] — [Assignee] — [Due]

## Backlog
- [ ] **Task Name** — [Description] — [Priority]

## Done
- [x] **Task Name** — [Completed YYYY-MM-DD] — [Notes]
```

### CHANGELOG.md Template
```markdown
# Changelog: [Project Name]

## [Unreleased]
### Added
- Feature description

### Changed
- Improvement description

### Fixed
- Bug fix description

## [1.0.0] - YYYY-MM-DD
### Added
- Initial release
```

---

## 🔄 SYNC CHECKLIST (Weekly)

- [ ] `git pull origin main` in all projects
- [ ] Update `PROJECT_INDEX.md` with current status
- [ ] Review `TASKS.md` in each project
- [ ] Run health checks on active projects
- [ ] Verify no secrets in git (`git log --all --full-history -- "**/*.key"`)
- [ ] Check disk space (`du -sh * | sort -hr`)
- [ ] Update dependencies where safe
- [ ] Backup critical config (`.env` files externally)

---

## 🆘 EMERGENCY PROCEDURES

### Accidentally Deleted File
```bash
# Restore from git
git restore path/to/file

# Or from specific commit
git restore -s COMMIT_HASH -- path/to/file
```

### Committed Secret
```bash
# 1. Rotate the secret immediately (API key, password)
# 2. Remove from history (BFG Repo-Cleaner or git filter-repo)
# 3. Force push (COORDINATE WITH TEAM)
git push origin --force --all
```

### Corrupted Project State
```bash
# 1. Stash local changes
git stash -u

# 2. Reset to known good commit
git reset --hard GOOD_COMMIT

# 3. Reapply stashed changes selectively
git stash pop
# Resolve conflicts
```

### Cross-Project Contamination
```bash
# 1. Identify contaminated files
git diff --name-only HEAD~5..HEAD | grep -E "^OtherProject/"

# 2. Restore those files
git restore -s HEAD~5 -- OtherProject/contaminated.file

# 3. Commit fix
git commit -m "Fix: restore OtherProject files from cross-contamination"
```

---

## 📞 ESCALATION

| Issue | Contact | Channel |
|-------|---------|---------|
| Build broken | Project owner | GitHub Issue |
| Security vulnerability | Security team | Private report |
| Data loss | Admin | Immediate |
| Architecture dispute | Tech lead | Discussion |
| Skill/agent bug | Maintainer | GitHub Issue |

---

## 📌 QUICK REFERENCE CARD

```
WORKSPACE: /root/AI-Projects
MAIN BRANCH: main
CURRENT BRANCH: master

KEY FILES:
  README.md          ← Start here
  SETUP.md           ← Installation
  MASTER_PROMPT.md   ← This guide
  CLAUDE.md          ← Workspace rules
  PROJECT_INDEX.md   ← Project status

COMMANDS:
  /scan              ← Full workspace scan
  /workspace         ← Project status
  /dev <task>        ← CodeForce team
  /research <topic>  ← ScoutTeam
  /qa <task>         ← ShieldSquad
  /rpi:plan <feature>← RPI workflow

GIT:
  One file = one commit
  Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
  No force push without coordination

SKILLS:
  Always check first
  Skill("skill-name", "context")
  Built-in: 14 | Project: 60+

PROJECTS (5 core):
  1. FuturisticTerminalApp  (Android/Kotlin)
  2. artemis                (Python/MCP)
  3. OpenMontage            (Python/Video)
  4. claude-code-best-practice (Ref/TS)
  5. Arcade-Hub-Project-Perfect-World (Roblox/Luau)
```

---

## 📅 VERSION HISTORY

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-11-26 | Initial master prompt created |

---

**This document is the single source of truth for workspace organization. Update it when structure changes. Never work without reading it first.**

---

*Generated for AI Projects Workspace — IMDE Ecosystem — 2026-11-26*