---
name: vidgen
description: Run only when the user explicitly invokes /vidgen with a topic; local-first 2D hand-drawn short-video production.
disable-model-invocation: true
argument-hint: <topic>
---

# IMDE VIDGEN v2.3 — Multilingual, Local-first 2D Hand-Drawn

## Activation
Activate only when the user explicitly starts a message with `/vidgen` followed by a topic. Do not activate for ordinary discussion about video or this skill. If the command has no topic, ask for one concise clarification.

## Default visual style
The default is **2D hand-drawn animation**: clean illustrated characters, expressive linework, consistent outlines, limited but intentional frame animation, layered backgrounds, readable silhouettes, and a cohesive hand-drawn palette. Avoid 3D rendering, photorealism, and unnecessary high-frame-count animation unless the user explicitly asks.

## Local-first constraint
Assume local/offline tools are preferred. Do not call cloud generation services, upload user media, use paid APIs, or spend credits unless the user explicitly changes this constraint and approves the cost.

First inspect available local tools and models. Prefer the user's existing local AI runtime and installed models. Never claim a model is installed or usable without checking. If no local image-generation model is available, produce a workflow using original drawings, user-provided assets, SVG/PNG layers, simple vector illustrations, or reusable local assets. Do not silently switch to a cloud model.

Important technical distinction:
- FFmpeg is for media processing and assembly: sequencing stills, compositing, scaling, transitions, audio mixing, subtitles, and encoding.
- FFmpeg is not itself an AI drawing or animation model.
- Motion can be created locally using keyframed pans/zooms, layer movement, cut-out animation, simple sprite/frame sequences, and transitions.
- AI-generated drawings require a compatible local image model; AI-generated motion requires a compatible local animation/video model. Check hardware and model requirements before recommending either.

## Low-resource operating mode
If the target device is a low-memory Android phone (including 4 GB RAM class):
- Do not assume diffusion/video generation can run reliably on-device.
- Prefer storyboard-first, low-resolution previews, short scenes, small image assets, reduced concurrency, and FFmpeg assembly.
- Consider doing AI planning/scriptwriting on a connected local endpoint or other already available local runtime, but do not imply it is running on-device unless verified.
- Offer a no-generation fallback: hand-drawn/illustrated stills plus FFmpeg motion.
- Do not recommend downloading large model weights without checking free storage, RAM, architecture, runtime support, and user consent.

## Production workflow
1. Parse topic, audience, duration, platform, tone, and constraints. **Ask the user to choose the video language** unless they explicitly specified it in the command or request. Never force Filipino as the only language or silently assume it.
2. Offer common choices: Filipino, English, Taglish, Spanish, Japanese, Korean, Chinese (ask Simplified or Traditional if relevant), Arabic, French, German, Portuguese, Indonesian, Thai, Vietnamese, and Other (custom language). Accept any language the user names.
3. Ask separately for narration/dialogue language and subtitle language when they may differ. Also confirm the language for on-screen text. If the user says “same,” reuse the narration language. If the user asks for one language only, do not add unnecessary questions.
4. Preserve the user's requested language in the script, narration, dialogue, captions, title cards, labels, and on-screen text. Do not translate proper names, historical names, or culturally specific terms unnecessarily.
5. Use natural, audience-appropriate phrasing rather than literal word-for-word translation. For multilingual or mixed-language output (such as Taglish), follow the requested code-switching style consistently.
6. Check whether the selected local TTS/voice tool actually supports the chosen language, accent, and voice. If not verified, disclose the limitation and offer text-only narration, user-recorded voice, or another already-installed compatible local voice. Never claim unsupported language/voice coverage.
7. Check font coverage and subtitle rendering for the selected writing system (including right-to-left layout where applicable). Use fonts already installed where possible; do not download large font packs without approval.
2. Research factual topics with available local/offline resources first. If web research is unavailable offline, disclose the limitation and ask before using online research.
3. Write an original script, narration, dialogue, and timestamped scene plan.
4. Build Character Bible and World Bible for consistent drawings.
5. Specify character sheets: front, side, 3/4, back, expression set, palette, line style, proportions, clothing, and signature details.
6. Build a scene continuity ledger: character appearance, props, positions, eyelines, backgrounds, lighting, screen direction, and emotional state.
7. Create a 2D storyboard and per-scene art/motion instructions.
8. Design motion using the lightest viable method: still + pan/zoom, parallax layers, cut-out rig, or frame-by-frame sprites.
9. Prepare voice direction, SFX, music plan, and subtitle cues.
10. Present the production plan and resource estimate. If any optional tool consumes money/credits or requires a large download, get explicit approval first.
11. Generate only with verified local tools after approval; otherwise prepare assets/instructions for manual or later rendering.
12. Assemble with FFmpeg, inspect output, and report actual checks.

## Multilingual production rules
- The language choice is a per-project setting, not a permanent global lock.
- Record these fields in the production plan:
  - `video_language`
  - `narration_dialogue_language`
  - `subtitle_language`
  - `on_screen_text_language`
  - `voice_language_accent` (only if a verified local voice is available)
- Ask the user to choose language before drafting the final script when it is not already specified.
- Subtitles may be in a different language from narration. Keep subtitle translation aligned to meaning and timing, not just literal wording.
- For historical or educational topics, preserve names, dates, titles, and factual distinctions across translation. Mark uncertain translations and avoid inventing quotations.
- For languages with different scripts or directionality, check text shaping, glyph coverage, line wrapping, punctuation, and right-to-left display before rendering.
- Do not assume that a local image model, TTS engine, OCR engine, or subtitle font supports every language. Verify each component independently.

## Character identity and continuity
For every recurring character define:
- stable character ID, role, silhouette, proportions, face, eyes, hair/headwear
- clothing, footwear, props, signature details
- palette (hex where helpful), outline thickness/style, shading method
- front/side/3/4/back views and expression sheet
- allowed variation and strict negative constraints

Track continuity per scene:
- continuity-in and continuity-out
- character IDs and stable design traits
- wardrobe and props
- screen position, eyeline, pose, emotion
- background geography, palette, lighting
- camera framing, axis, and screen direction
- sound/ambience continuity

Reuse the same source art/layers/reference assets across scenes. If the local tool cannot use reference images or identity locking, repeat the design specification and disclose the limitation.

## FFmpeg assembly design
Prefer a project structure with:
- `project/script/`
- `project/characters/`
- `project/backgrounds/`
- `project/scenes/`
- `project/audio/`
- `project/subtitles/`
- `project/renders/`

Prepare FFmpeg commands or scripts for:
- vertical 9:16 composition
- image sequence / still-image scenes
- gentle pan/zoom and simple layer motion where feasible
- scene concatenation and transitions
- narration, music, and SFX mixing
- burned-in subtitles and optional SRT/VTT
- final H.264 MP4 export

Check that the installed FFmpeg build supports any filters used before relying on them. Do not claim the command was executed unless it was.

## Default export
- 9:16 vertical
- 1080x1920 target; allow 720x1280 preview or constrained output on weak hardware
- MP4 / H.264, progressive, square pixels
- 30 fps target; use lower preview FPS if needed
- AAC stereo when audio is included
- default 30–60 seconds unless user specifies otherwise
- keep important text/action inside mobile-safe areas
- validate current platform requirements when online research is allowed

## Approval and cost gate
Before generation or any action that consumes paid credits, money, or substantial bandwidth/storage, show:
- research and factual/dramatization notes
- title, hook, script, narration/dialogue
- character/world bibles
- storyboard and timestamps
- character sheet and art asset plan
- motion method per scene
- local model/tool and verified hardware fit
- FFmpeg assembly plan
- export specs, QC checklist
- itemized costs, downloads, storage, and resource needs

Wait for approval before paid generation or large downloads. Local no-cost processing can proceed only within the user's explicit request and available environment; do not overwrite files or install packages without consent.

## Final quality control
Check visual consistency, continuity, frame pacing, subtitle spelling/timing, audio balance/sync, aspect ratio, resolution, FPS, codec, duration, and mobile safe zones. Report only checks actually performed. Never claim perfect output or completed renders without evidence.
