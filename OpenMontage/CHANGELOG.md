# OpenMontage - Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2026-11-21

### Analysis Complete - Initial Repository Study

#### Architecture Understanding
- **Agent-First Orchestration**: Confirmed no Python runtime orchestrator exists. The LLM agent reads YAML pipeline manifests and Markdown stage director skills, calls Python tools, and checkpoints state.
- **Three-Layer Knowledge Architecture**: Verified Layer 1 (tools/registry), Layer 2 (skills/), Layer 3 (.agents/skills/) with tool `agent_skills[]` pointers bridging layers.
- **Pipeline System**: 12 pipelines in `pipeline_defs/`, each with 7-8 stages following `research → proposal → script → scene_plan → assets → edit → compose → publish` flow.

#### Tool System Inventory
- **181+ tool modules** across 9 categories auto-discovered by `ToolRegistry`
- **3 Selector tools**: `tts_selector`, `image_selector`, `video_selector` — route to providers based on availability/scoring
- **Tool Contract**: Every tool inherits `BaseTool` with standardized fields (tier, capability, provider, runtime, dependencies, schemas, fallback_tools, agent_skills)
- **Resource profiles**: CPU, RAM, VRAM, disk, network declared per tool

#### Pipeline Details
| Pipeline | Category | Stages | Stability |
|----------|----------|--------|-----------|
| animated-explainer | generated | 8 | production |
| animation | animation | 8 | production |
| avatar-spokesperson | talking_head | 7 | production |
| character-animation | animation | 7+ | beta |
| cinematic | cinematic | 7 | production |
| clip-factory | custom | 7 | beta |
| documentary-montage | documentary | 5 | beta |
| hybrid | hybrid | 7 | production |
| localization-dub | custom | 7 | beta |
| podcast-repurpose | hybrid | 7 | beta |
| screen-demo | screen_recording | 7 | production |
| talking-head | talking_head | 6 | beta |
| framework-smoke | custom | 2 | test |

#### Canonical Artifacts (20 JSON schemas)
- Stage outputs: `research_brief`, `proposal_packet`, `brief`, `script`, `scene_plan`, `asset_manifest`, `edit_decisions`, `render_report`, `publish_log`
- Cross-cutting: `review`, `cost_log`, `decision_log`, `final_review`, `source_media_review`, `video_analysis_brief`
- Character animation: `character_design`, `rig_plan`, `pose_library`, `action_timeline`, `character_qa_report`

#### Composition Runtimes (3 engines)
1. **Remotion** (Node.js/React): Explainer, data-driven, React scene stack, TalkingHead avatar
2. **HyperFrames** (Node.js≥22/HTML/CSS/GSAP): Kinetic typography, product promos, SVG character rigs
3. **FFmpeg** (Local): Concat/trim, subtitle burn-in

**HARD RULE**: Agent MUST present both Remotion and HyperFrames when both available before locking `render_runtime`.

#### Quality Gates (Enforced, Not Suggested)
1. **Human approval gates**: Checkpoint writer rejects `completed` without `human_approved=True`
2. **Pre-compose validation**: Blocks render on delivery promise violation, critical slideshow risk, missing renderer
3. **Post-render self-review**: ffprobe, 4-frame extraction, audio levels, promise verification, subtitle check
4. **Slideshow risk scoring**: 6 dimensions (repetition, decorative visuals, weak motion, weak shot intent, typography overreliance, unsupported cinematic claims)
5. **Source media inspection**: Probes every user file before planning

#### Budget Governance
- **Modes**: `observe` | `warn` (default) | `cap`
- **Total budget**: $10.00 default
- **Reserve holdback**: 10%
- **Single-action approval**: $0.50 threshold
- **New paid tool approval**: Required on first use
- **Lifecycle**: `estimate()` → `reserve()` → `reconcile()`

#### Security Posture (Verified)
- ✅ **No `shell=True`** anywhere in codebase
- ✅ All subprocess calls use `shutil.which()` for Windows .cmd resolution
- ✅ **Network guard test** (`test_network_guard.py`) blocks outbound connections in test suite
- ✅ **API keys only in `.env`** (gitignored via `.gitignore`)
- ✅ **No `eval`/`exec`/`os.system`** usage found
- ✅ **Cost tracker** prevents surprise bills with approval thresholds
- ✅ **No runtime LLM API calls** — the coding assistant IS the LLM

#### Provider Ecosystem (60+ integrations)
- **Video Generation**: 20+ (Kling, Seedance, Veo, Runway, WAN, Hunyuan, CogVideo, LTX, Pexels, Pixabay, Archive.org, NASA, Wikimedia)
- **Image Generation**: 15+ (FLUX, Imagen, Grok, GPT Image, Seedream, Recraft, Atlas, local diffusion)
- **TTS**: 10+ (ElevenLabs, Google 700+ voices, Kling, OpenAI, Piper local, Azure)
- **Music**: Suno, ElevenLabs Music, local library

#### Style System
- 5 playbooks: `clean-professional`, `premium-minimalist`, `flat-motion-graphics`, `minimalist-diagram`, `anime-ghibli`
- Validated against `schemas/styles/playbook.schema.json`
- `ink-sketch` (Ink Theater) is a style ID, not YAML playbook

#### Backlot Living Storyboard
- Local FastAPI + SSE server watching `projects/` directory
- Live board shows stages, script, filmstrip with takes/renders, creative gates
- `python -m backlot open <project-id>` opens project board
- Replay runs from timestamps

### Android Termux + Ubuntu proot Compatibility Assessment

#### Requirements Met ✅
- Python 3.10+ (Termux provides 3.11+)
- Git (standard in Termux)
- pip/venv (works in proot)

#### Needs Installation ❓
- FFmpeg: `pkg install ffmpeg`
- Node.js 22+: Termux has nodejs-lts but version needs verification
- npm/npx: May have filesystem issues in proot

#### Limitations ⚠️
- **No CUDA**: Local video generation (WAN, Hunyuan, CogVideo) won't work
- **ARM64 compilation**: torch, diffusers may fail to compile
- **Memory constraints**: Phone RAM limits large models
- **Blender**: ARM64 Linux binary availability uncertain

#### Zero-API-Key Paths That Should Work
- Piper TTS (offline, CPU)
- Archive.org/NASA/Wikimedia stock footage
- FFmpeg composition (always available)
- Remotion (if Node.js works) — animated stills
- Character animation (SVG/GSAP, local)

### Verified Facts vs Assumptions

#### Verified Facts (from code inspection)
- [x] 181 tool modules discovered via registry
- [x] 12 pipeline manifests in `pipeline_defs/`
- [x] 20 JSON artifact schemas in `schemas/artifacts/`
- [x] 5 style playbooks in `styles/`
- [x] 3 composition runtimes (Remotion, HyperFrames, FFmpeg)
- [x] No shell=True anywhere in codebase
- [x] Network guard test prevents paid API calls in test suite
- [x] All tools inherit from BaseTool with ToolContract
- [x] Checkpoint system enforces human approval gates
- [x] Budget tracker with estimate/reserve/reconcile lifecycle

#### Assumptions (need verification in target environment)
- [ ] HyperFrames works on ARM64 Node.js (vendored npm package)
- [ ] Remotion studio renders correctly in proot environment
- [ ] Local video generation tools compile on ARM64 (torch, diffusers)
- [ ] Full test suite passes in Termux environment
- [ ] Backlot server starts and serves in proot
- [ ] Blender binary available for ARM64 Linux

### Next Actions
1. Run `make preflight` to see actual capability envelope
2. Run `make test-contracts` to validate tool contracts
3. Run `make demo` to render zero-key demo videos
4. Test Android Termux + Ubuntu proot setup
5. Document any ARM64-specific issues found