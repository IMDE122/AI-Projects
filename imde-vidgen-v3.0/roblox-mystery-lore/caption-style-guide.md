# CAPTION STYLE GUIDE
# Roblox Mystery Lore: "The Last Admin"
# Cinematic Caption Direction per Scene/Beat
# Version: 1.0 | Date: 2026-11-25

---

## DESIGN PHILOSOPHY

Captions are **designed motion graphics**, not generic subtitles. Each scene/beat gets a distinct style that:
- Supports the emotional beat
- Maintains readability (WCAG AA ≥4.5:1 contrast)
- Avoids covering faces/action
- Stays within platform safe areas (bottom 200px buffer on 9:16)
- Uses exact narration text + audio-chunk timing (no redundant transcription)

---

## FONT LIBRARY (Locally Installed - Verified)

| Font Family | Weights | Glyph Coverage | Use Case |
|-------------|---------|----------------|----------|
| **Inter** | 100-900 | Latin, Cyrillic, Greek | Primary UI, accessibility, credits |
| **Space Grotesk** | 300-700 | Latin, extended | Kinetic, tech, glitch scenes |
| **Merriweather** | 300-900 | Latin, extended | Cinematic, documentary, serif |
| **Nunito** | 200-900 | Latin, extended | Comic/pop, friendly |
| **JetBrains Mono** | 100-800 | Latin, Cyrillic, code | Typewriter, code/console scenes |
| **DM Sans** | 400-700 | Latin | Clean, modern, lower-thirds |

**Installation**: All fonts available via `fc-list` and `font-manager`. No download needed.

---

## SCENE-BY-SCENE CAPTION SPECIFICATIONS

### SCENE 1: INTRO ABANDONED PLACE (0:00-0:05)
**Narration**: *"They say every game has its secrets... but some secrets refuse to stay hidden."*

| Property | Value |
|----------|-------|
| **Style** | Cinematic Lower-Third |
| **Font** | Merriweather Italic |
| **Size** | 48px (scales to 42px on mobile) |
| **Weight** | 400 |
| **Color** | Gold `#FFD700` |
| **Outline** | Black `#000000`, 2px stroke |
| **Shadow** | 0px 4px 8px `rgba(0,0,0,0.6)` |
| **Tracking** | +20 (letter-spacing) |
| **Placement** | Top-center, 10% from top (y=192px) |
| **Max Width** | 80% safe area (864px) |
| **Line Breaks** | Natural phrase breaks |
| **Animation** | Fade-in (0.5s) → Hold → Fade-out (0.5s) |
| **Timing** | Per-phrase chunks (see timing sheet) |
| **Alignment** | Center |
| **Safe Area** | Well above bottom 200px buffer |

**ASS Style Definition**:
```ass
Style: Scene1_Cinematic,Merriweather,48,&H00D7FFFF,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,192,192,10
```

---

### SCENE 2: AVATAR WALK TO RIFT (0:05-0:11)
**Narration**: *"...especially when they're guarded by something that doesn't want to be found."*

| Property | Value |
|----------|-------|
| **Style** | Kinetic Typography |
| **Font** | Space Grotesk Semi-Bold |
| **Size** | 52px |
| **Weight** | 600 |
| **Color** | Cyan `#00FFE5` |
| **Outline** | Neon Blue `#0066CC`, 1px stroke |
| **Shadow** | 0px 0px 12px `rgba(0,255,229,0.8)` (glow) |
| **Tracking** | +10 |
| **Placement** | Center-bottom, 25% from bottom (y=1440px) |
| **Max Width** | 85% safe area (918px) |
| **Animation** | Word-by-word reveal (0.15s/word) + subtle scale bounce |
| **Timing** | Per-word sync with audio |
| **Alignment** | Center |
| **Direction** | LTR, each word fades in |

**ASS Style Definition**:
```ass
Style: Scene2_Kinetic,Space Grotesk,52,&H00E5FFFF,&H00000000,&H00CC6600,&H00000000,0,0,0,0,100,100,0,0,1,1.5,1.5,2,1440,1440,15
```

---

### SCENE 3: REALITY WARP TRANSITION (0:11-0:18)
**Narration**: *"Down here... the code speaks louder than words."*

| Property | Value |
|----------|-------|
| **Style** | Kinetic + Glitch |
| **Font** | Space Grotesk Bold |
| **Size** | 56px |
| **Weight** | 700 |
| **Color** | Cyan `#00FFE5` → Magenta `#FF006E` (shift mid-phrase) |
| **Outline** | Black `#000000`, 2px |
| **Shadow** | Glitch offset: 2px 0px `#FF006E`, -2px 0px `#00FFE5` |
| **Tracking** | +15 |
| **Placement** | Center, 30% from bottom (y=1344px) |
| **Animation** | **Glitch reveal**: Text fragments → reassemble |
| **Timing** | "Down here" (cyan) → pause (0.3s) → "the code speaks louder than words" (magenta shift) |
| **Alignment** | Center |

**ASS Style Definition**:
```ass
Style: Scene3_Glitch,Space Grotesk,56,&H00E5FFFF,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,1344,1344,15
```

---

### SCENE 4: CORRUPTED NAVIGATION (0:18-0:25)
**Narration**: *"They tried to lock it away. But curiosity... never dies."*

| Property | Value |
|----------|-------|
| **Style** | Kinetic (continued) |
| **Font** | Space Grotesk Medium |
| **Size** | 50px |
| **Weight** | 500 |
| **Color** | White `#FFFFFF` |
| **Outline** | Magenta `#FF006E`, 1.5px |
| **Shadow** | 0px 4px 12px `rgba(255,0,110,0.5)` |
| **Tracking** | +5 |
| **Placement** | Center-bottom, 20% from bottom (y=1536px) |
| **Animation** | Line-by-line fade + slight slide-up |
| **Timing** | "They tried to lock it away." (line 1) → pause (0.4s) → "But curiosity... never dies." (line 2, emphasis on "never dies") |
| **Alignment** | Center |

**ASS Style Definition**:
```ass
Style: Scene4_Kinetic,Space Grotesk,50,&H00FFFFFF,&H00000000,&H006E00FF,&H00000000,0,0,0,0,100,100,0,0,1,1.5,1.5,2,1536,1536,10
```

---

### SCENE 5: CONSOLE DISCOVERY (0:25-0:32)
**Narration**: *"Project ███. The last admin's final experiment."*

| Property | Value |
|----------|-------|
| **Style** | Comic/Pop (Speech Bubble) |
| **Font** | Nunito ExtraBold |
| **Size** | 44px |
| **Weight** | 800 |
| **Color** | Yellow `#FFFD44` |
| **Outline** | Red `#FF0000`, 3px |
| **Shadow** | 4px 4px 0px `#FF0000` (hard drop shadow) |
| **Background** | Rounded rect bubble: `#1A1A2E` @ 90% opacity, 20px padding |
| **Tracking** | 0 |
| **Placement** | Center, 20% from bottom (y=1536px), above console UI |
| **Animation** | Typewriter (per-character, 0.05s/char) with cursor blink |
| **Timing** | "Project ███." (typewriter) → "The last admin's final experiment." (fade-in after) |
| **Alignment** | Center |

**ASS Style Definition**:
```ass
Style: Scene5_Comic,Nunito,44,&H0044FDFF,&H001A1A2E,&H000000FF,&H00000000,0,0,0,0,100,100,0,0,1,3,3,2,1536,1536,12
```

---

### SCENE 6: ENTITY CHARGE ESCAPE (0:32-0:38)
**Narration**: *"Some doors should stay closed. But I'm not here to follow the rules."*

| Property | Value |
|----------|-------|
| **Style** | Typewriter (Code/Console) |
| **Font** | JetBrains Mono Medium |
| **Size** | 40px |
| **Weight** | 500 |
| **Color** | White `#FFFFFF` |
| **Outline** | None |
| **Shadow** | 0px 0px 8px `rgba(255,255,255,0.3)` (subtle glow) |
| **Tracking** | +50 (monospace feel) |
| **Placement** | Center, 25% from bottom (y=1440px) |
| **Animation** | Typewriter with blinking block cursor `_` |
| **Timing** | "Some doors should stay closed." (0.04s/char) → cursor blink (0.5s) → "But I'm not here to follow the rules." (0.04s/char) |
| **Alignment** | Left-aligned (code block style), centered horizontally |
| **Special** | Cursor character `_` blinks at 530ms interval |

**ASS Style Definition**:
```ass
Style: Scene6_Typewriter,JetBrains Mono,40,&H00FFFFFF,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,2,1440,1440,10
```

---

### SCENE 7: ESCAPE REALITY RESTORED (0:38-0:44)
**Narration**: *"What started as curiosity... becomes a story only you can tell."*

| Property | Value |
|----------|-------|
| **Style** | Documentary Lower-Third |
| **Font** | Merriweather Regular |
| **Size** | 42px |
| **Weight** | 400 |
| **Color** | White `#FFFFFF` |
| **Outline** | Black `#000000`, 1px |
| **Shadow** | 0px 2px 4px `rgba(0,0,0,0.5)` |
| **Tracking** | 0 |
| **Placement** | Top-left, 5% from top/left (x=54px, y=96px) |
| **Max Width** | 60% (648px) |
| **Animation** | Fade-in (0.8s) → Hold → Fade-out (0.8s) |
| **Timing** | Full sentence as single unit |
| **Alignment** | Left |

**ASS Style Definition**:
```ass
Style: Scene7_Doc,Merriweather,42,&H00FFFFFF,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,1,1,2,96,96,10
```

---

### SCENE 8: ITEM CLOSEUP REVELATION (0:44-0:50)
**Narration**: *"The truth is out there. Waiting for someone curious enough to find it."*

| Property | Value |
|----------|-------|
| **Style** | Documentary Lower-Third (continued) |
| **Font** | Merriweather Regular |
| **Size** | 40px |
| **Weight** | 400 |
| **Color** | White `#FFFFFF` |
| **Outline** | Black `#000000`, 1px |
| **Placement** | Top-left, 5% from top/left |
| **Animation** | Cross-fade from Scene 7 style |
| **Timing** | "The truth is out there." (sentence 1) → "Waiting for someone curious enough to find it." (sentence 2) |
| **Alignment** | Left |

---

### SCENE 9: CLOSING TEXT (0:50-0:55)
**Narration**: *"What's YOUR Roblox story? ... The truth is out there..."*

| Property | Value |
|----------|-------|
| **Style** | Accessibility-First (High Contrast) |
| **Font** | Inter Bold |
| **Size** | 64px (large for readability) |
| **Weight** | 700 |
| **Color** | White `#FFFFFF` |
| **Outline** | Black `#000000`, 3px (thick for max contrast) |
| **Shadow** | None (outline sufficient) |
| **Tracking** | +10 |
| **Placement** | Center, 80% from bottom (y=384px) |
| **Max Width** | 90% (972px) |
| **Animation** | Fade-in (1s) + subtle scale pulse (1.0 ↔ 1.02, 3s period) |
| **Timing** | "What's YOUR Roblox story?" (main) → "The truth is out there..." (sub, 1s delay, smaller) |
| **Alignment** | Center |
| **WCAG** | AAA compliant (7:1+ contrast) |

**ASS Style Definition**:
```ass
Style: Scene9_A11y,Inter,64,&H00FFFFFF,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,3,3,2,384,384,15
```

---

### SCENE 10: CREDITS (0:55-0:57)
**Narration**: *"Directed by AI. Created with Kokoro TTS."*

| Property | Value |
|----------|-------|
| **Style** | Clean Accessibility |
| **Font** | Inter Regular |
| **Size** | 28px |
| **Weight** | 400 |
| **Color** | Dim Gray `#666666` |
| **Outline** | None |
| **Placement** | Center, 5% from top (y=96px) |
| **Animation** | Fade-in (0.5s) → Hold |
| **Alignment** | Center |

**ASS Style Definition**:
```ass
Style: Scene10_Credits,Inter,28,&H00666666,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,2,96,96,10
```

---

## TIMING SHEET (Exact Audio-Chunk Sync)

| Scene | Narration Chunk | Start (s) | End (s) | Duration | Words | Style Note |
|-------|-----------------|-----------|---------|----------|-------|------------|
| 1 | "They say every game has its secrets..." | 0.0 | 2.5 | 2.5 | 8 | Phrase 1 |
| 1 | "...but some secrets refuse to stay hidden." | 2.5 | 5.0 | 2.5 | 8 | Phrase 2 |
| 2 | "...especially when they're guarded..." | 5.0 | 7.5 | 2.5 | 6 | Word-sync |
| 2 | "...by something that doesn't want to be found." | 7.5 | 11.0 | 3.5 | 10 | Word-sync |
| 3 | "Down here..." | 11.0 | 12.5 | 1.5 | 2 | Pause after |
| 3 | "...the code speaks louder than words." | 13.0 | 18.0 | 5.0 | 7 | Color shift |
| 4 | "They tried to lock it away." | 18.0 | 21.0 | 3.0 | 6 | Line 1 |
| 4 | "But curiosity... never dies." | 21.5 | 25.0 | 3.5 | 5 | Line 2, emphasis |
| 5 | "Project ███." | 25.0 | 27.0 | 2.0 | 2 | Typewriter |
| 5 | "The last admin's final experiment." | 27.5 | 32.0 | 4.5 | 6 | Fade-in |
| 6 | "Some doors should stay closed." | 32.0 | 34.5 | 2.5 | 6 | Typewriter |
| 6 | "But I'm not here to follow the rules." | 35.0 | 38.0 | 3.0 | 8 | Typewriter |
| 7 | "What started as curiosity..." | 38.0 | 40.5 | 2.5 | 5 | Doc style |
| 7 | "...becomes a story only you can tell." | 41.0 | 44.0 | 3.0 | 7 | Doc style |
| 8 | "The truth is out there." | 44.0 | 46.5 | 2.5 | 5 | Doc style |
| 8 | "Waiting for someone curious enough to find it." | 47.0 | 50.0 | 3.0 | 8 | Doc style |
| 9 | "What's YOUR Roblox story?" | 50.0 | 52.5 | 2.5 | 5 | A11y style |
| 9 | "The truth is out there..." | 53.0 | 55.0 | 2.0 | 5 | Sub, smaller |
| 10 | "Directed by AI. Created with Kokoro TTS." | 55.0 | 57.0 | 2.0 | 7 | Credits |

---

## EXPORT SPECIFICATIONS

### ASS (Advanced SubStation Alpha) - Primary
- **File**: `output/captions.ass`
- **Styles**: 10 defined styles (Scene1_Cinematic through Scene10_Credits)
- **Events**: 22 dialogue events (one per narration chunk)
- **Karaoke**: Inline `{\k}` tags for word-level Scene 2, per-char `{\t}` for typewriter Scenes 5-6
- **Positioning**: `\pos(x,y)` for each event
- **Transforms**: `\fad`, `\t`, `\move`, `\clip` as needed

### SRT (SubRip) - Fallback/Portable
- **File**: `output/captions.srt`
- **Format**: Sequential indices, timestamps, plain text
- **No styling** (player-dependent rendering)
- **Use case**: Platform auto-caption fallback

### VTT (WebVTT) - Web/HTML5
- **File**: `output/captions.vtt`
- **Cues**: Same timing as SRT
- **Styling**: `::cue` CSS for basic colors
- **Use case**: Web embed, browser playback

---

## FFMPEG INTEGRATION

### Burn-in (Hard Subtitles) - For Platform Uploads
```bash
ffmpeg -i scenes_compiled.mp4 -vf "ass=captions.ass:fontsdir=/usr/share/fonts" \
-c:v libx264 -preset medium -crf 18 -c:a copy output_burned.mp4
```

### Soft Subtitles (Multiple Tracks) - For Archival
```bash
ffmpeg -i scenes_compiled.mp4 -i captions.ass -i captions.srt \
-map 0:v -map 0:a -map 1 -map 2 \
-c:v copy -c:a copy -c:s:0 ass -c:s:1 srt \
-metadata:s:s:0 language=eng -metadata:s:s:1 language=eng \
output_multitrack.mp4
```

### Sidecar Files (Platform Native)
- Upload `captions.srt` / `captions.vtt` alongside video to TikTok/YouTube/Reels
- Platform handles rendering, user can toggle

---

## QUALITY ASSURANCE CHECKLIST

- [ ] All 22 narration chunks timed ±0.1s to Kokoro TTS output
- [ ] No caption overlaps avatar face (check Scenes 1, 2, 5, 7, 8)
- [ ] All text within inner 80% safe area (864×1536)
- [ ] Bottom 200px (y > 1720) free of critical caption content
- [ ] Contrast ratio ≥4.5:1 for all styles (WCAG AA)
- [ ] Scene 9 (A11y) ≥7:1 (WCAG AAA)
- [ ] Font files embedded/available at render time
- [ ] ASS styles parse without errors (`ffmpeg -vf "ass=test.ass" -f null -`)
- [ ] SRT/VTT timestamps match ASS exactly
- [ ] No orphan words (widows) in line breaks
- [ ] Reading speed ≤21 chars/second (comfortable)
- [ ] Minimum display time ≥1.5s per chunk
- [ ] Typewriter cursor blink consistent (530ms)
- [ ] Glitch shadow offsets render correctly in libass
- [ ] Speech bubble background (Scene 5) doesn't clip text
- [ ] Cross-fade Scene 7→8 smooth (no pop)

---

## PLATFORM-SPECIFIC NOTES

| Platform | Caption Handling | Recommendation |
|----------|------------------|----------------|
| **TikTok** | Auto-caption + manual SRT upload | Burn-in ASS for style guarantee; upload SRT for accessibility |
| **YouTube Shorts** | Auto-caption + manual VTT/SRT | Burn-in for style; VTT for CC button |
| **Facebook Reels** | Auto-caption + manual SRT | Burn-in; SRT for translation support |

**Best Practice**: Burn-in styled captions (ASS via FFmpeg) + upload SRT sidecar for platform accessibility features.

---

## REGISTRY ENTRY

```json
{
  "caption_style_registry": {
    "project": "roblox-mystery-lore",
    "styles_count": 10,
    "fonts_verified": ["Inter", "Space Grotesk", "Merriweather", "Nunito", "JetBrains Mono", "DM Sans"],
    "export_formats": ["ASS", "SRT", "VTT"],
    "burn_in_method": "ffmpeg libass filter",
    "safe_area_compliance": true,
    "wcag_level": "AA (Scene 9: AAA)",
    "last_updated": "2026-11-25"
  }
}
```

---

*Generated by IMDE VIDGEN v3.0 — Caption Motion Designer*
*Part of: roblox-mystery-lore production*
*Registry: /root/.claude/skills/vidgen/registry/caption-style-registry.json*