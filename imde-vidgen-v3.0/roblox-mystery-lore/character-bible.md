# CHARACTER BIBLE & VISUAL CONTINUITY GUIDE
# Roblox Mystery Lore: "The Last Admin"
# Version: 1.0 | Date: 2026-11-25

---

## PROTAGONIST: "THE EXPLORER" (Roblox Avatar)

### Base Identity
- **Archetype**: Curious explorer / truth seeker
- **Rig Type**: R15 (15 body parts) with Rthro proportions adaptation
- **Gender Presentation**: Ambiguous/Player-choice neutral
- **Scale**: Standard Roblox avatar (1.0, 1.0, 1.0)

### COLOR PALETTE (Locked - DO NOT DEVIATE)

| Element | Hex | RGB | Usage |
|---------|-----|-----|-------|
| Skin Tone | #FDBF8C | 253, 191, 140 | All exposed skin |
| Hair | #2C1810 | 44, 24, 16 | Dark brown/black hair |
| Shirt | #1A1A2E | 26, 26, 46 | Dark navy (almost black) |
| Pants | #16213E | 22, 33, 62 | Deep blue |
| Accent/Tool Glow | #7B2CBF | 123, 44, 191 | Purple glow (tool, effects) |
| Eye Highlight | #00FFE5 | 0, 255, 229 | Cyan (mystery glow) |
| Particle/Fog | #FFFFFF (20% opacity) | 255, 255, 255 | Ambient particles |

### WARDROBE (Consistent Across All Scenes)

| Slot | Asset | Description | Rig Attachment |
|------|-------|-------------|----------------|
| Head | Classic Roblox face | Neutral expression, slight brow furrow | Head |
| Hair | "Pal Hair" / "Brown Hair" | Medium length, slightly messy | Head |
| Face | "Man" / "Woman" face (neutral) | Slight determination | Head |
| Shirt | Custom dark navy | Long sleeve, slight wear texture | Torso |
| Pants | Custom deep blue | Standard Roblox pants | LeftLeg/RightLeg |
| Back Accessory | None (for rigging clarity) | — | — |
| Front Accessory | Glowing tool/hammer | Purple glow emitter | RightHand |
| Waist | Utility belt | Dark, holds "scripts" | Waist |

### PROPORTIONS (R15 → Rthro Adaptation)

```
Standard R15 Joints (15 parts):
Head → UpperTorso → LowerTorso
     → LeftUpperArm → LeftLowerArm → LeftHand
     → RightUpperArm → RightLowerArm → RightHand
     → LeftUpperLeg → LeftLowerLeg → LeftFoot
     → RightUpperLeg → RightLowerLeg → RightFoot

Rthro Scaling Factors (applied uniformly):
- Head: 1.15x
- Torso: 1.05x
- Limbs: 1.1x length, 1.05x width
- Hands/Feet: 1.2x
```

### ANIMATION KEY POSES (Rigged Cut-Out)

| Pose ID | Name | Frame | Description | Easing |
|---------|------|-------|-------------|--------|
| P01 | Idle_Breathe | 0-60 | Subtle breathing, weight shift | ease-in-out (2s loop) |
| P02 | Walk_Cycle | 0-12 | 12-frame walk, arms counter-swing | linear |
| P03 | Walk_Stop | 12-14 | Deceleration, foot plant | ease-out |
| P04 | Look_Around | 0-18 | Head turn L→R, torso follow | ease-in-out |
| P05 | Reach_Forward | 0-10 | Right arm extend, fingers spread | ease-out |
| P06 | Console_Touch | 10-14 | Fingers contact surface, glow pulse | ease-in |
| P07 | React_Surprise | 0-6 | Jump back, arms guard face | ease-out (sharp) |
| P08 | Dash_Escape | 0-8 | Blur streak, pose stretched | ease-out |
| P09 | Crouch_Examine | 0-12 | Knees bend, lean forward, head tilt | ease-in-out |
| P10 | Item_Pickup | 0-10 | Crouch → stand, item lift | ease-out |
| P11 | Emote_Determined | 0-20 | Fist clench, head up, chest out | ease-in-out |
| P12 | Emote_Curious | 0-15 | Head tilt, hand to chin | ease-in-out |

### EXPRESSION/EMOTE KEYFRAMES (Face Rig)

| Expression | Brow | Eyes | Mouth | Duration |
|------------|------|------|-------|----------|
| Neutral | Flat | Open, forward | Closed line | Loop |
| Determined | Furrowed down | Narrow, focused | Firm line | Hold |
| Surprised | Raised high | Wide open | O-shape | 6 frames |
| Curious | One raised | Slightly narrowed | Slight smirk | Hold |
| Fear | Raised, inner up | Wide, darting | Open, gasp | 4 frames |
| Relief | Relaxed | Soft, half-lidded | Slight smile | Hold |

### SCREEN DIRECTION RULES

| Rule | Implementation |
|------|----------------|
| **Left-to-Right = Progress** | Avatar moves L→R when advancing story |
| **Right-to-Left = Retreat/Flashback** | Only for entity chase or memory |
| **Center = Revelation** | Key discoveries centered |
| **Avatar Face** | Always visible or implied (no back-only unless intentional) |
| **Eye Line** | Match scene focus (console, entity, item) |

---

## ANTAGONIST: "THE CORRUPTED" (Entity)

### Identity
- **Archetype**: Glitched remnant of admin experiment
- **Rig Type**: Custom 12-part rig (simplified, more geometric)
- **Nature**: Not evil - corrupted, confused, protective

### COLOR PALETTE (Contrast to Protagonist)

| Element | Hex | RGB | Usage |
|---------|-----|-----|-------|
| Primary Body | #0D0D0D | 13, 13, 13 | Near-black void |
| Glitch Accent | #FF006E | 255, 0, 110 | Hot pink/magenta corruption |
| Core Glow | #FB5607 | 251, 86, 7 | Orange-red (inner fire) |
| Particle Trail | #8338EC | 131, 56, 236 | Purple glitch particles |
| Eye/Weak Point | #00FFE5 | 0, 255, 229 | Same cyan as protagonist (connection) |

### SHAPE LANGUAGE

- **Angular, jagged** vs protagonist's rounded
- **Fractured geometry** - body parts slightly separated
- **Glitch displacement** - random vertex offset shader
- **Scale**: 1.3x protagonist (looming presence)

### ANIMATION KEY POSES

| Pose ID | Name | Frame | Description |
|---------|------|-------|-------------|
| C01 | Idle_Glitch | 0-30 | Subtle vertex displacement, flicker |
| C02 | Hover_Approach | 0-24 | Float forward, no legs (ghost-like) |
| C03 | Charge | 0-12 | Sudden acceleration, trail effect |
| C04 | Recoil | 0-8 | Knocked back, glitch intensifies |
| C05 | Observe | 0-18 | Head tilt, particle swarm around |
| C06 | Dissipate | 0-20 | Fade, particles scatter, geometry breaks |

### BEHAVIOR RULES
- Never speaks (only glitch sounds)
- Reacts to protagonist's actions (not proactive evil)
- Glitch intensity = proximity to truth
- Weak point: cyan core (same as protagonist's eye highlight)

---

## ENVIRONMENT COLOR CONTINUITY

### WORLD STATE A: "ABANDONED PLACE" (Scenes 1-2, 7-8)

| Element | Palette |
|---------|---------|
| Sky/Fog | #0F0F1A → #1A1A2E (gradient) |
| Ground | #16213E (cracked concrete texture) |
| Structures | #1A1A2E with #0F0F1A details |
| Lighting | Single warm streetlight: #FFD700 (gold) |
| Particles | Dust motes: #FFFFFF @ 15% opacity |

### WORLD STATE B: "CORRUPTED RIFT" (Scenes 3-6)

| Element | Palette |
|---------|---------|
| Sky/Void | #0D0D0D (near black) |
| Ground | #16213E with #FF006E glitch veins |
| Floating Blocks | #1A1A2E with #7B2CBF edges |
| Corrupted Textures | #FF006E, #FB5607, #8338EC (animated) |
| Lighting | Neon: #7B2CBF (purple), #00FFE5 (cyan) |
| Particles | Glitch squares, code fragments, purple motes |

### TRANSITION: State A → State B (Scene 3)

```
Duration: 2 seconds
Effects:
1. Color grade shift: desaturate → oversaturate magenta/cyan
2. Pixel sort displacement (vertical)
3. Chromatic aberration: R/G/B channel offset
4. Audio: Low-pass filter sweep + glitch stutter
5. Avatar: Brief outline flash (#7B2CBF)
```

---

## LIGHTING RIG (Per Scene)

| Scene | Key Light | Fill Light | Rim Light | Practical |
|-------|-----------|------------|-----------|-----------|
| 1 | Streetlight (top-down) | Ambient fog | None | Streetlamp glow |
| 2 | Streetlight (side) | Bounce from ground | Subtle rim (cyan) | Rift glow (purple) |
| 3 | Rift (below) | Neon reflections | Strong rim (magenta) | Code blocks emit |
| 4 | Corrupted textures | Entity glow | Dynamic (entity) | ERROR textures |
| 5 | Console (front) | Console bounce | Subtle | Console screen |
| 6 | Entity (chase) | Sparks | Sharp (magenta) | Entity core |
| 7 | Dawn/Reset (top) | Ambient warm | Soft gold | Item glow |
| 8 | Item (self-illum) | Ground bounce | None | Item pulse |
| 9-10 | None (text only) | — | — | — |

---

## CAMERA RULES

| Rule | Specification |
|------|---------------|
| Aspect Ratio | 9:16 (1080×1920) locked |
| Safe Area | Inner 80% (864×1536) for critical content |
| Platform UI Buffer | Bottom 200px reserved for captions/UI |
| Camera Shake | Only Scene 6 (entity charge) - max 15px |
| Zoom | Only Scene 5 (console close-up) - 1.5x |
| Pan | Scene 1 (slow), Scene 7 (medium) |
| Static | Scenes 2, 4, 5, 8, 9, 10 |

---

## ASSET NAMING CONVENTION

```
char_protagonist_[pose]_[angle].png
char_corrupted_[pose]_[angle].png
bg_[worldstate]_[layer]_[parallax_depth].png
prop_[name]_[state].png
fx_[effect]_[color].png
```

Examples:
- `char_protagonist_idle_front_01.png`
- `char_protagonist_walk_03_side.png`
- `char_corrupted_charge_front_01.png`
- `bg_abandoned_ground_parallax_1.0.png`
- `bg_rift_codeblocks_parallax_0.3.png`
- `prop_console_active.png`
- `fx_glitch_purple_01.png`

---

## RIGGING SPECIFICATION (For Cut-Out Animation)

### Protagonist (R15-based, 15 parts + face)

```
Root (HumanoidRootPart)
├── LowerTorso
│   ├── UpperTorso
│   │   ├── Head
│   │   │   ├── Face (separate layer for expressions)
│   │   │   └── Hair
│   │   ├── LeftUpperArm → LeftLowerArm → LeftHand
│   │   └── RightUpperArm → RightLowerArm → RightHand (tool attachment)
│   ├── LeftUpperLeg → LeftLowerLeg → LeftFoot
│   └── RightUpperLeg → RightLowerLeg → RightFoot
```

### Corrupted Entity (Custom 12 parts)

```
Root (EntityCore)
├── Core (central glow)
├── UpperBody
│   ├── Head (geometric)
│   ├── LeftArm (fragmented)
│   └── RightArm (fragmented)
├── LowerBody
│   ├── LeftLeg (float)
│   └── RightLeg (float)
└── GlitchFragments (6 detached pieces, parented to Core)
```

---

## CONTINUITY CHECKLIST (Per Render)

- [ ] Protagonist skin tone: #FDBF8C exact
- [ ] Protagonist shirt: #1A1A2E exact
- [ ] Protagonist pants: #16213E exact
- [ ] Protagonist tool glow: #7B2CBF exact
- [ ] Entity primary: #0D0D0D exact
- [ ] Entity glitch: #FF006E exact
- [ ] Shared cyan: #00FFE5 exact (eyes, weak point, particles)
- [ ] Screen direction: L→R progress, R→L retreat
- [ ] Avatar face visibility: maintained
- [ ] Parallax layer speeds: consistent per world state
- [ ] Lighting color temps: match scene spec
- [ ] Safe area: all critical content within 80%
- [ ] Caption placement: avoids avatar face, bottom 200px buffer

---

## VERSION HISTORY

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-11-25 | Initial character bible, palette lock, rig spec, animation poses |

---

*Generated by IMDE VIDGEN v3.0 — Character Bible Module*
*Part of: roblox-mystery-lore production*
*Registry: /root/.claude/skills/vidgen/registry/*