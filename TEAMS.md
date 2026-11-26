# Teams Registry

Master list of all saved teams. Updated automatically by /save, /edit, /delete.

## Core Teams (Default)

| Team | Command | Agents | Skills | Files |
|------|---------|--------|--------|-------|
| CodeForce | /dev | Architect, Coder, Debugger, Tester | coding, debugging, GitHub Actions, build fix | .claude/agents/architect.md, .claude/agents/coder.md, .claude/agents/debugger.md, .claude/agents/tester.md |
| PixelCrew | /design | UI Designer, UX Planner, Asset Maker | layout, color/theme, mockup | .claude/agents/ui-designer.md, .claude/agents/ux-planner.md, .claude/agents/asset-maker.md |
| ScoutTeam | /research | Searcher, Analyst, Summarizer | web search, comparison, fact-check | .claude/agents/searcher.md, .claude/agents/analyst.md, .claude/agents/summarizer.md |
| WordSmiths | /content | Writer, Editor, Translator | writing, proofreading, translation | .claude/agents/writer.md, .claude/agents/editor.md, .claude/agents/translator.md |
| ShieldSquad | /qa | Reviewer, Security Checker, Final Inspector | code review, testing, quality check | .claude/agents/reviewer.md, .claude/agents/security-checker.md, .claude/agents/final-inspector.md |

## Discovered Teams (From Project Scans)

| Team | Command | Agents | Skills | Source |
|------|---------|--------|--------|--------|
| Time Orchestrator | /time-orchestrator | Time Agent | time-fetcher, time-svg-creator | claude-code-best-practice/agent-teams |
| Weather Orchestrator | /weather-orchestrator | Weather Agent | weather-fetcher, weather-svg-creator | claude-code-best-practice |
| RPI Development | /rpi:plan, /rpi:research, /rpi:implement | Product Manager, Requirement Parser, Technical CTO Advisor, Senior Software Engineer, Constitutional Validator, Documentation Analyst Writer, Code Reviewer, UX Designer | — | claude-code-best-practice/development-workflows/rpi |
| OpenMontage Creative | /animated-drawing, /backlot, /ink-art, /reel | — | 40+ skills (AI video, 3D, audio, design) | OpenMontage |
| VideoGen Studio | /videogen | App Builder, UI Designer, OpenMontage Integrator | artifact-design, tailwind-design-system, remotion-best-practices, ai-video-gen, create-video, flux-best-practices, video_toolkit | videogen-app |

## All Available Agents (30)

| Agent | Description | Tools | Source |
|-------|-------------|-------|--------|
| architect | System architect - designs structure, chooses tech, defines interfaces | Read, Write, Edit, Bash, TaskCreate, TaskList, WebFetch, WebSearch | Core |
| coder | Implements features, writes code, builds components | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| debugger | Finds and fixes bugs, analyzes errors, optimizes performance | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| tester | Writes and runs tests, verifies functionality, checks edge cases | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| ui-designer | Designs UI layouts, components, visual hierarchy | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| ux-planner | Plans user flows, wireframes, interaction design | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| asset-maker | Creates visual assets, icons, illustrations, style guides | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| searcher | Finds information, searches web, locates code/docs | Read, Write, Edit, Bash, WebFetch, WebSearch, TaskCreate, TaskList | Core |
| analyst | Analyzes data, compares options, evaluates trade-offs | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| summarizer | Summarizes findings, creates reports, extracts key insights | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| writer | Writes content, drafts documents, creates copy | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| editor | Edits content, improves clarity, checks grammar/style | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| translator | Translates content, localizes for target languages | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| reviewer | Reviews code for correctness, style, best practices | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| security-checker | Audits code for security vulnerabilities, OWASP issues | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| final-inspector | Final quality gate, verifies all checks pass, approves release | Read, Write, Edit, Bash, TaskCreate, TaskList | Core |
| code-reviewer | Reviews code for correctness and best practices | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| constitutional-validator | Validates against constitutional principles | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| documentation-analyst-writer | Analyzes and writes documentation | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| product-manager | Manages product requirements and priorities | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| requirement-parser | Parses and structures requirements | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| senior-software-engineer | Senior engineering implementation | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| technical-cto-advisor | Strategic technical advisory | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| ux-designer | UX design and user experience | Read, Write, Edit, Bash, TaskCreate, TaskList | RPI |
| development-workflows-research-agent | Researches development workflows | Read, Write, Edit, Bash, TaskCreate, TaskList | Best Practice |
| presentation-claude-code | Creates Claude Code presentations | Read, Write, Edit, Bash, TaskCreate, TaskList | Best Practice |
| presentation-claude-gemini | Creates Claude + Gemini presentations | Read, Write, Edit, Bash, TaskCreate, TaskList | Best Practice |
| presentation-vibe-coding | Creates vibe coding presentations | Read, Write, Edit, Bash, TaskCreate, TaskList | Best Practice |
| time-agent | Fetches current time for Dubai | Read, Write, Edit, Bash, TaskCreate, TaskList | Agent Teams |
| weather-agent | Fetches weather data for Dubai | Read, Write, Edit, Bash, TaskCreate, TaskList | Best Practice |
| app-builder | Full-stack application builder - designs and implements web applications | Read, Write, Edit, Bash, TaskCreate, TaskList, WebFetch, WebSearch | VideoGen |
| video-gen-ui-designer | UI/UX designer for video generation applications | Read, Write, Edit, Bash, TaskCreate, TaskList | VideoGen |
| openmontage-integrator | Integrates with OpenMontage agents and skills for video/image generation | Read, Write, Edit, Bash, TaskCreate, TaskList, WebFetch, WebSearch | VideoGen |

## All Available Skills (56)

### Core Skills (Built-in)
- dataviz, artifact-design, artifact-diagramming, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, claude-api, workflow-authoring, run, plugin-authoring, init, security-review

### Project Skills (Consolidated to .claude/skills/)
- **Time/Weather**: time-fetcher, time-skill, time-svg-creator, weather-fetcher, weather-svg-creator
- **AI/Media**: agent-browser, ai-video-gen, avatar-video, create-video, faceswap, heygen, elevenlabs, sound-effects, text-to-speech, speech-to-text, azure-speech-to-text, azure-text-to-speech, music, acestep, ltx2
- **Video/Animation**: ffmpeg, flux-best-practices, remotion, remotion-best-practices, playwright-recording, video-edit, video-download, video-translate, video-understand, video_toolkit, animated-drawing, backlot, ink-art, reel, lottie-bodymovin
- **3D/Visualization**: threejs-animation, threejs-fundamentals, threejs-geometry, threejs-interaction, threejs-lighting, threejs-loaders, threejs-materials, threejs-postprocessing, threejs-shaders, threejs-textures, d3-viz, beautiful-mermaid, visual-style
- **Design/Systems**: tailwind-design-system, framer-motion, vercel-composition-patterns, vercel-react-best-practices, web-design-guidelines, setup-api-key, bfl-api
- **Presentation**: presentation, presentation-structure, presentation-styling, vibe-to-agentic-framework

### Scoped Skills (Project-Specific)
- claude-code-best-practice:agent-browser, claude-code-best-practice:time-skill, claude-code-best-practice:weather-fetcher, claude-code-best-practice:weather-svg-creator
- claude-code-best-practice/agent-teams:time-fetcher, claude-code-best-practice/agent-teams:time-svg-creator

## All Available Commands (20)

### Control Commands
- /teams, /scan, /auto, /combo, /workspace, /save, /edit, /delete, /status, /done

### Core Team Commands
- /dev, /design, /research, /content, /qa

### Discovered Commands
- /time-orchestrator, /weather-orchestrator
- /rpi:plan, /rpi:research, /rpi:implement
- /animated-drawing, /backlot, /ink-art, /reel
- /videogen

## Hooks & Settings (from claude-code-best-practice)

**Hooks**: 33 event types configured in `.claude/hooks/scripts/hooks.py` with sound notifications
- PreToolUse, PostToolUse, PostToolUseFailure, PostToolBatch
- UserPromptSubmit, UserPromptExpansion, Notification, MessageDisplay
- Stop, StopFailure, SubagentStart, SubagentStop
- PreCompact, PostCompact, SessionStart, SessionEnd, Setup
- TeammateIdle, TaskCreated, TaskCompleted, ConfigChange
- WorktreeCreate, WorktreeRemove, InstructionsLoaded
- Elicitation, ElicitationResult, PermissionRequest, PermissionDenied
- CwdChanged, FileChanged (.env files)

**Settings**: `.claude/settings.json` with:
- Permissions allowlist (Edit, Write, Bash, WebFetch, MCP servers)
- Denylist (destructive commands: rm, shred, chmod, docker, kubectl, etc.)
- Spinner customization with tips
- Status line command
- Auto-compact at 80%
- Git commit/PR attribution

---

*Auto-generated. Do not edit manually — use /save, /edit, /delete*