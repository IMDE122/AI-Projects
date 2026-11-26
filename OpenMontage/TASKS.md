# OpenMontage - Task Tracking

## Completed Analysis Tasks
- [x] Read all core documentation (README.md, AGENT_GUIDE.md, PROJECT_CONTEXT.md, CLAUDE.md)
- [x] Inspect repository structure and architecture
- [x] Analyze pipeline definitions (12 pipelines)
- [x] Review tool registry and BaseTool contract
- [x] Examine all 9 tool categories (181+ tools)
- [x] Study checkpoint system and artifact schemas (20 artifacts)
- [x] Analyze composition runtimes (Remotion, HyperFrames, FFmpeg)
- [x] Review budget governance and cost tracking
- [x] Examine quality gates and reviewer protocol
- [x] Check security patterns (no shell=True, network guard)
- [x] Assess Android Termux + Ubuntu proot compatibility
- [x] Document verified facts vs assumptions

## Immediate Next Steps (Environment Setup)

### For Standard Linux/macOS
- [ ] Install FFmpeg: `brew install ffmpeg` / `sudo apt install ffmpeg`
- [ ] Install Node.js 22.23.4+: Use `.node-version` or nvm
- [ ] Run `make setup` to install all dependencies
- [ ] Add API keys to `.env` (optional — many free paths exist)

### For Android Termux + Ubuntu proot
- [ ] `pkg install python ffmpeg nodejs-lts git`
- [ ] `pip install -r requirements.txt`
- [ ] `cd remotion-composer && npm install`
- [ ] `cp .env.example .env`
- [ ] Test basic pipeline with zero API keys (documentary-montage, animated-explainer with Piper TTS)

## Validation Tasks
- [ ] Run `make preflight` to see actual capability envelope
- [ ] Run `make test-contracts` to validate tool contracts
- [ ] Run `make demo` to render zero-key demo videos
- [ ] Test `video_compose.get_info()` for render engine availability
- [ ] Verify Backlot board starts: `python -m backlot open`
- [ ] Test checkpoint system with a sample project

## Compatibility Testing (Termux/proot)
- [ ] Verify FFmpeg works in Termux
- [ ] Test Node.js 22+ and npx in proot
- [ ] Test Remotion composer build/render in proot
- [ ] Test HyperFrames via npx in proot
- [ ] Test Piper TTS installation and execution
- [ ] Test basic pipeline execution end-to-end
- [ ] Document ARM64-specific issues (torch, diffusers compilation)

## Pipeline Validation
- [ ] Test animated-explainer pipeline (production)
- [ ] Test documentary-montage pipeline (beta, free footage path)
- [ ] Test screen-demo pipeline with synthetic TerminalScene
- [ ] Test character-animation pipeline (local SVG rigs)
- [ ] Test cinematic pipeline
- [ ] Test hybrid pipeline

## Quality Gate Verification
- [ ] Verify human approval gates enforce at correct stages
- [ ] Test pre-compose validation blocks broken plans
- [ ] Test post-render self-review (ffprobe, frames, audio)
- [ ] Test slideshow risk scoring
- [ ] Test source media inspection
- [ ] Verify decision_log audit trail

## Budget & Cost Tracking
- [ ] Verify cost estimation works for various tools
- [ ] Test budget modes: observe, warn, cap
- [ ] Test single-action approval threshold ($0.50)
- [ ] Test new paid tool approval requirement
- [ ] Verify cost_log persistence

## Skill System Validation
- [ ] Verify Layer 3 skills load correctly from `.agents/skills/`
- [ ] Test agent_skills[] pointers resolve correctly
- [ ] Verify meta skills (reviewer, checkpoint-protocol, onboarding)
- [ ] Test taste-direction and bespoke-composition skills

## Documentation Updates Needed
- [ ] Update PROJECT_MEMORY.md with any new findings
- [ ] Document Termux/proot specific setup if successful
- [ ] Note any ARM64 compilation issues
- [ ] Record working vs non-working tool combinations

## Known Issues to Investigate
1. **Node.js version**: Termux may have older Node; need to verify 22.23.4+
2. **npm/npx**: May have filesystem permission issues in proot
3. **torch/diffusers**: ARM64 compilation may fail for local video generation
4. **Blender**: ARM64 Linux binary availability for blender_world tool
5. **HyperFrames**: npm package resolution in proot environment
6. **Remotion**: Chrome/Chromium dependency for rendering in headless

## Security Review Items
- [ ] Confirm no shell=True usage anywhere (verified: none found)
- [ ] Confirm all API keys only in .env (gitignored)
- [ ] Verify network guard test blocks outbound in test suite
- [ ] Check for any eval/exec/os.system usage (none found)
- [ ] Verify subprocess calls use shutil.which for Windows compatibility
- [ ] Confirm no credentials in codebase or git history

## Architecture Deep-Dive Items
- [ ] Study executive-producer orchestration skills
- [ ] Analyze video_selector scoring algorithm (7 dimensions)
- [ ] Review delivery_promise validation logic
- [ ] Examine slideshow_risk scoring dimensions
- [ ] Study variation_checker for scene diversity
- [ ] Analyze cost_tracker reserve/reconcile logic