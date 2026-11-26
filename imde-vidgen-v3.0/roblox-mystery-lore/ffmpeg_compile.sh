#!/bin/bash
# FFmpeg Compilation Script for Roblox Mystery Lore
# "The Last Admin" - 55s Vertical Short-Form Video
# Platform: TikTok / YouTube Shorts / Facebook Reels (9:16)

set -e

PROJECT_DIR="/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore"
ASSETS_DIR="$PROJECT_DIR/assets"
AUDIO_DIR="$PROJECT_DIR/audio"
OUTPUT_DIR="$PROJECT_DIR/output"
SCENES_DIR="$PROJECT_DIR/scenes"

mkdir -p "$OUTPUT_DIR" "$SCENES_DIR"

echo "=== Step 1: Convert SVG assets to PNG (rsvg-convert) ==="
which rsvg-convert >/dev/null 2>&1 || { echo "ERROR: rsvg-convert not found. Install: apt-get install librsvg2-bin"; exit 1; }

# Convert all SVGs to 1080x1920 PNGs (9:16)
for svg in $(find "$ASSETS_DIR" -name "*.svg"); do
    png="${svg%.svg}.png"
    if [ ! -f "$png" ]; then
        rsvg-convert -w 1080 -h 1920 "$svg" -o "$png"
        echo "Converted: $(basename $svg)"
    fi
done

echo "=== Step 2: Generate scene videos from PNG sequences ==="

# Scene 1: Intro (5s, 300 frames @ 60fps)
echo "Rendering Scene 1..."
ffmpeg -y -loop 1 -i "$ASSETS_DIR/backgrounds/bg_abandoned_sky_fog_parallax_0.0.png" \
  -loop 1 -i "$ASSETS_DIR/backgrounds/bg_abandoned_structures_parallax_0.2.png" \
  -loop 1 -i "$ASSETS_DIR/backgrounds/bg_abandoned_midground_parallax_0.5.png" \
  -loop 1 -i "$ASSETS_DIR/backgrounds/bg_abandoned_ground_parallax_1.0.png" \
  -loop 1 -i "$ASSETS_DIR/props/prop_streetlight_flicker.png" \
  -filter_complex "
    [0:v]scale=1080:1920,format=rgba[bg0];
    [1:v]scale=1080:1920,format=rgba[bg1];
    [2:v]scale=1080:1920,format=rgba[bg2];
    [3:v]scale=1080:1920,format=rgba[bg3];
    [4:v]scale=100:400,format=rgba[sl];
    [bg0][bg1]overlay=0:0[comp1];
    [comp1][bg2]overlay=0:0[comp2];
    [comp2][bg3]overlay=0:0[comp3];
    [comp3][sl]overlay=800:200[comp4];
    [comp4]fade=t=in:st=0:d=0.5,fade=t=out:st=4.5:d=0.5[scene1]
  " \
  -map "[scene1]" -t 5 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  "$SCENES_DIR/scene_01.mp4" 2>&1 | tail -3

echo "Scene 1 done."

# Scene 2: Walk to Rift (6s, 360 frames)
echo "Rendering Scene 2..."
ffmpeg -y -loop 1 -i "$ASSETS_DIR/backgrounds/bg_abandoned_ground_parallax_1.0.png" \
  -loop 1 -i "$ASSETS_DIR/props/prop_rift_purple_glow.png" \
  -loop 1 -i "$ASSETS_DIR/characters/protagonist_walk_1.png" \
  -filter_complex "
    [0:v]scale=1080:1920,format=rgba[bg];
    [1:v]scale=200:200,format=rgba[rift];
    [2:v]scale=200:400,format=rgba[char];
    [bg][rift]overlay=440:1000[riftbg];
    [riftbg][char]overlay=200:1300[charbg];
    [charbg]fade=t=in:st=0:d=0.3,fade=t=out:st=5.7:d=0.3[scene2]
  " \
  -map "[scene2]" -t 6 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  "$SCENES_DIR/scene_02.mp4" 2>&1 | tail -3

echo "Scene 2 done."

echo "=== Step 3: Compile all scenes with audio ==="

# Concatenate scene videos
echo "Creating scene list..."
cat > "$SCENES_DIR/scene_list.txt" << EOF
file 'scene_01.mp4'
file 'scene_02.mp4'
EOF

# Note: Full compilation requires all 10 scenes
# For now, create a 2-scene demo to verify pipeline
echo "Compiling demo (first 2 scenes)..."
ffmpeg -y -f concat -safe 0 -i "$SCENES_DIR/scene_list.txt" \
  -i "$AUDIO_DIR/narration/n01_intro.wav" \
  -filter_complex "[0:v]scale=1080:1920[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k \
  -shortest "$OUTPUT_DIR/demo_2scenes.mp4" 2>&1 | tail -5

echo "=== Step 4: Platform variants (after full compilation) ==="
echo "To create platform variants, run:"
echo "  ffmpeg -i output_1080p.mp4 -vf 'scale=1080:1920' -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k output_tiktok.mp4"
echo "  ffmpeg -i output_1080p.mp4 -vf 'scale=1080:1920' -r 60 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k output_shorts.mp4"
echo "  ffmpeg -i output_1080p.mp4 -vf 'scale=1080:1920' -r 30 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k output_reels.mp4"

echo "=== Compilation Complete ==="
echo "Output: $OUTPUT_DIR/demo_2scenes.mp4"
echo "Note: Full 10-scene compilation requires all scene assets to be rendered individually."