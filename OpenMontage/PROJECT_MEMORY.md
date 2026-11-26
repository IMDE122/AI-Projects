# OpenMontage - Project Memory

## Project Overview
OpenMontage is an **open-source, AI-orchestrated video production platform** that turns an AI coding assistant into a full video production studio. The agent reads pipeline manifests (YAML), follows stage director skills (Markdown), calls Python tools, and checkpoints state — no runtime Python orchestrator exists.

## Architecture Summary

### Core Philosophy
- **Agent-First**: The LLM agent IS the orchestrator — reads YAML manifests, follows Markdown skills, calls Python tools
- **Python = Tools + Persistence only** — No orchestration logic, creative decisions, review logic in Python
- **Three-Layer Knowledge Architecture**:
  - Layer 1: `tools/tool_registry.py` — What tools exist (runtime capabilities, status, cost)
  - Layer 2: `skills/` — How OpenMontage uses them (project conventions)
  - Layer 3: `.agents/skills/` — How the technology works (generic API rules)

### Key Components
1. **Tool Registry** (`tools/tool_registry.py`) — Auto-discovers 181+ tool modules, reports capabilities
2. **Pipeline Definitions** (`pipeline_defs/`) — 12 YAML manifests defining stage workflows
3. **Stage Director Skills** (`skills/pipelines/`) — 110+ Markdown files teaching HOW to execute each stage
4. **Meta Skills** (`skills/meta/`) — Reviewer, checkpoint protocol, onboarding, taste-direction, bespoke-composition
5. **Artifacts** (20 JSON schemas) — Canonical outputs per stage validated against schemas
6. **Style Playbooks** (`styles/*.yaml`) — Visual language, typography, motion, audio profiles
7. **Composition Runtimes** — Remotion (React), HyperFrames (HTML/CSS/GSAP), FFmpeg (fallback)
8. **Backlot Board** — Local living storyboard server watching `projects/` directory

## Pipeline System

### Available Pipelines (12)
| Pipeline | Category | Stability | Key Feature |
|----------|----------|-----------|-------------|
| animated-explainer | generated | production | Research-first, narration, visuals, music |
| animation | animation | production | Motion graphics, kinetic typography |
| avatar-spokesperson | talking_head | production | Avatar-driven presenter videos |
| character-animation | animation | beta | Local rigged cartoon characters, SVG rigs, HyperFrames |
| cinematic | cinematic | production | Trailer, teaser, mood-driven edits |
| clip-factory | custom | beta | Batch short-form clips from long source |
| documentary-montage | documentary | beta | Retrieval-first from free stock/open archives |
| hybrid | hybrid | production | Source footage + AI-generated support |
| localization-dub | custom | beta | Subtitle, dub, translate existing video |
| podcast-repurpose | hybrid | beta | Podcast highlights to video |
| screen-demo | screen_recording | production | Software screen recordings, TerminalScene |
| talking-head | talking_head | beta | Footage-led speaker videos |

### Standard 8-Stage Flow
```
research → proposal → script → scene_plan → assets → edit → compose → publish
```

Each stage: reads director skill → calls tools → produces canonical artifact → self-reviews → checkpoints → human approval gate

### Checkpoint System
- JSON files in `projects/<project_id>/checkpoint_<stage>.json`
- Status: `pending` | `in_progress` | `awaiting_human` | `completed` | `failed`
- Gate enforcement: `human_approval_default` from manifest is binding
- History preserved in `projects/<project_id>/history/`

### Canonical Artifacts (20 schemas)
`research_brief`, `proposal_packet`, `brief`, `script`, `scene_plan`, `asset_manifest`, `edit_decisions`, `render_report`, `publish_log`, `review`, `cost_log`, `decision_log`, `final_review`, `source_media_review`, `video_analysis_brief`, `character_design`, `rig_plan`, `pose_library`, `action_timeline`, `character_qa_report`

## Tool System

### 181+ Tools in 9 Categories
- **analysis** (15): Transcription, scene detection, frame sampling, video understanding
- **audio** (32): 18 TTS providers + tts_selector, 6 music, audio_mixer, audio_enhance
- **avatar** (5): HeyGen/Kling avatars, lip sync, talking_head (SadTalker)
- **capture** (3): Screen recording, Cap, selector
- **character** (1): character_animation (specs, SVG rigs, poses, timelines, QA)
- **enhancement** (6): upscale, bg_remove, face_enhance, face_restore, eye_enhance, color_grade
- **graphics** (38): 29 image gen + image_selector, 3D (Three.js, Blender, Atlas/fal), diagrams
- **video** (50+): 33 video gen + video_selector, video_compose, hyperframes_compose, video_stitch, clip retrieval, 17 stock sources
- **subtitle** (1): subtitle_gen

### Selector Pattern (3 selectors)
- `tts_selector` → all `capability="tts"` tools
- `image_selector` → all `capability="image_generation"` tools
- `video_selector` → all `capability="video_generation"` tools

### Tool Contract (BaseTool)
Every tool declares: `name`, `version`, `tier`, `capability`, `provider`, `runtime` (LOCAL/LOCAL_GPU/API/HYBRID), `stability`, `dependencies`, `input_schema`, `output_schema`, `fallback_tools`, `agent_skills`, `resource_profile`, `retry_policy`

## Composition Runtimes

### Three Engines (locked at proposal in `edit_decisions.render_runtime`)
| Engine | Type | Best For |
|--------|------|----------|
| Remotion | Node.js/React | Explainer, data-driven, React scene stack, TalkingHead avatar |
| HyperFrames | Node.js≥22/HTML/CSS/GSAP | Kinetic typography, product promos, launch reels, SVG character rigs |
| FFmpeg | Local binary | Pure concat/trim, subtitle burn-in |

**HARD RULE**: When both Remotion and HyperFrames available, agent MUST present both options before locking runtime.

## Budget Governance
- **Modes**: `observe` | `warn` | `cap` (default: warn)
- **Total budget**: $10 default
- **Reserve holdback**: 10%
- **Single-action approval**: $0.50 threshold
- **New paid tool approval**: Required on first use
- Lifecycle: `estimate()` → `reserve()` → `reconcile()`

## Quality Gates
1. **Human approval gates** enforced by checkpoint writer (not suggested)
2. **Pre-compose validation** — blocks render if delivery promise violated, slideshow risk critical, renderer missing
3. **Post-render self-review** — ffprobe, frame extraction (4 positions), audio analysis, promise verification, subtitle check
4. **Slideshow risk scoring** — 6 dimensions prevent "animated PowerPoint"
5. **Source media inspection** — probes every user file before planning

## Provider Ecosystem (60+ integrations)
- **Video Generation**: 20+ providers (Kling, Seedance, Veo, Runway, WAN, Hunyuan, CogVideo, LTX, Pexels, Pixabay, Archive.org)
- **Image Generation**: 15+ providers (FLUX, Imagen, Grok, GPT Image, Seedream, Recraft, Atlas, local diffusion)
- **TTS**: 10+ providers (ElevenLabs, Google 700+ voices, Kling, OpenAI, Piper local, Azure)
- **Music**: Suno, ElevenLabs Music, local library

## Security Architecture
- **No shell=True** anywhere — all subprocess calls use `shutil.which()` for Windows .cmd resolution
- **Network guard in tests** — `test_network_guard.py` blocks outbound connections in test suite
- **API keys only in .env** (gitignored), never committed
- **Cost tracker** prevents surprise bills with approval thresholds
- **Asset cache** content-addressed with file fingerprinting
- **No runtime LLM API calls** — the coding assistant IS the LLM

## Compatibility Assessment: Android Termux + Ubuntu proot

### Requirements Check
| Dependency | Status | Notes |
|------------|--------|-------|
| Python 3.10+ | ✅ Available | Termux provides python 3.11+ |
| FFmpeg | ❓ Need install | `pkg install ffmpeg` in Termux |
| Node.js 22+ | ❓ Need install | Termux has nodejs-lts (v22), but npx may have issues |
| Git | ✅ Available | Standard in Termux |
| pip/venv | ✅ Available | Works in proot |

### Challenges
1. **Node.js/npm**: Termux's node may be older; npx resolution needs work
2. **GPU/acceleration**: No CUDA in proot; local video generation (WAN, Hunyuan) won't work
3. **Remotion/HyperFrames**: Need Node.js 22+ and npm; may have filesystem issues in proot
4. **Memory**: Large models need RAM; phone constraints apply
5. **FFmpeg**: Works in Termux but limited codecs
6. **Python packages**: Some (torch, diffusers) need compilation — may fail on ARM64

### What Works Without Cloud APIs
- **Piper TTS** (offline, CPU)
- **Archive.org/NASA/Wikimedia** stock footage (free, no keys)
- **FFmpeg composition** (always available)
- **Remotion** if Node.js works (React-based animation of stills)
- **Character animation** (SVG/GSAP, local)

### Recommended Setup for Termux
```bash
pkg install python ffmpeg nodejs-lts git
pip install -r requirements.txt
cd remotion-composer && npm install
cp .env.example .env
# Add any API keys for cloud providers
```

## Verified Facts vs Assumptions

### Verified Facts (from code inspection)
- 181 tool modules discovered via registry
- 12 pipeline manifests in `pipeline_defs/`
- 20 JSON artifact schemas in `schemas/artifacts/`
- 5 style playbooks in `styles/`
- 3 composition runtimes (Remotion, HyperFrames, FFmpeg)
- No shell=True anywhere in codebase
- Network guard test prevents paid API calls in test suite
- All tools inherit from BaseTool with ToolContract
- Checkpoint system enforces human approval gates
- Budget tracker with estimate/reserve/reconcile lifecycle

### Assumptions (need verification)
- HyperFrames works on ARM64 Node.js (vendored npm package)
- Remotion studio renders correctly in proot environment
- Local video generation tools compile on ARM64 (torch, diffusers)
- Full test suite passes in Termux environment
- Backlot server starts and serves in proot
- Blender binary available for ARM64 Linux

## Recommended Next Steps
1. **Run preflight capability check** to see actual available tools
2. **Test FFmpeg, Piper TTS, and basic composition** in target environment
3. **Attempt Remotion/HyperFrames setup** to verify Node.js compatibility
4. **Run contract tests** to validate tool contracts
5. **Document any ARM64-specific issues** for future compatibility work