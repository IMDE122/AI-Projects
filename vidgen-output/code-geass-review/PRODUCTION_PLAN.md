# Code Geass Review — Production Plan

## Project
- **Title**: "Code Geass: A Short Review" (2D Hand-Drawn Style, Stickman Narrator)
- **Language**: English (verified Kokoro en-us support)
- **Format**: 9:16 vertical (TikTok/Reels/Shorts)
- **Duration**: ~45-60 seconds
- **Animation Method**: 2D hand-drawn keyframes + stickman narrator cut-out animation
- **TTS**: Kokoro (en-us, voice_0)
- **Caption Style**: Comic/Pop Art (scene 1-3), Cinematic (scene 4-5)
- **FFmpeg**: Available with libass, libx264, frei0r

## Scene Breakdown

### Scene 1: Hook (0-8s)
- **Visual**: Stickman narrator walks on screen, gestures excitedly
- **Narration**: "Code Geass. A story about a boy who gained the power to command anyone. But at what cost?"
- **Caption Style**: Comic/pop, scale-pop animation
- **Keyframes**: walk-cycle-basic, scale-pop captions

### Scene 2: Setup (8-18s)
- **Visual**: Stickman holds up "Lelouch" sign, power symbol appears
- **Narration**: "Lelouch Lamperouge. Exiled prince. Genius strategist. Given the power of Geass by a mysterious witch."
- **Caption Style**: Documentary lower-third for names
- **Keyframes**: fade-in, lower-third-slide

### Scene 3: Conflict (18-32s)
- **Visual**: Stickman draws battle lines, chess pieces appear
- **Narration**: "He declares war on the Holy Britannian Empire. Using intellect, manipulation, and sacrifice. Every victory costs him something."
- **Caption Style**: Kinetic typography, word-highlight
- **Keyframes**: parallax-drift, word-highlight

### Scene 4: Theme (32-42s)
- **Visual**: Stickman sits quietly, reflective pose
- **Narration**: "The show asks: can you change the world without losing yourself? Can ends justify the means?"
- **Caption Style**: Cinematic, fade
- **Keyframes**: slow-camera-push, fade-in

### Scene 5: Verdict (42-52s)
- **Visual**: Stickman gives thumbs up, "MUST WATCH" stamp appears
- **Narration**: "Code Geass is a masterpiece. Strategic, emotional, and unforgettable. Ten out of ten."
- **Caption Style**: Comic/pop, scale-pop
- **Keyframes**: scale-pop, parallax-drift

## TTS Plan
- Engine: Kokoro (en-us, voice_0)
- 5 audio chunks (one per scene)
- 24kHz sample rate, mono, 16-bit

## Animation Plan
- Stickman narrator: cut-out rig with 6 poses (walk, point, hold-sign, draw, sit, thumbs-up)
- Background: hand-drawn style parallax layers
- Transitions: fade between scenes
- All motion: deterministic keyframes (NOT AI-generated)

## Caption Plan
- Font: DejaVu Sans Bold (verified installed)
- Size: 48px (readable on mobile)
- Safe area: bottom 20% for captions, top 10% for titles
- Colors: White text, black outline (3px), semi-transparent bg

## FFmpeg Compilation
- Codec: libx264, CRF 23
- Audio: AAC 128kbps
- Container: MP4
- Resolution: 1080x1920 (9:16)
- FPS: 30

## Cost/Space Estimate
- 5 audio files (~500KB each = 2.5MB)
- 5 scene images (~2MB each = 10MB)
- Final video: ~15-20MB
- Total disk: ~35MB
- No paid services, no cloud, no model downloads

## Approval Required Before
- TTS generation (Kokoro available, no approval needed for default engine)
- FFmpeg render (local, no approval needed)
- Any model download or paid service (none planned)