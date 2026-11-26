#!/bin/bash
# Full Animated Version Renderer for Roblox Mystery Lore
# Renders all 10 scenes with parallax, characters, props, transitions

set -e

PROJECT_DIR="/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore"
ASSETS="$PROJECT_DIR/assets"
AUDIO="$PROJECT_DIR/audio"
SCENES="$PROJECT_DIR/scenes"
OUTPUT="$PROJECT_DIR/output"

mkdir -p "$SCENES" "$OUTPUT"

FPS=30
W=1080
H=1920

echo "=== Rendering Scene 1: Intro Abandoned Place (0-5s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_sky_fog_parallax_0.0.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_structures_parallax_0.2.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_midground_parallax_0.5.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_ground_parallax_1.0.png" \
  -loop 1 -i "$ASSETS/props/prop_streetlight_flicker.png" \
  -loop 1 -i "$ASSETS/particles/fx_dust_mote.png" \
  -i "$AUDIO/narration/n01_intro.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[bg0];
    [1:v]scale=${W}:${H},format=rgba[bg1];
    [2:v]scale=${W}:${H},format=rgba[bg2];
    [3:v]scale=${W}:${H},format=rgba[bg3];
    [4:v]scale=100:400,format=rgba[sl];
    [5:v]scale=20:20,format=rgba[dust];
    [bg0][bg1]overlay=x='-t*0.5':y=0[comp1];
    [comp1][bg2]overlay=x='-t*1.5':y=0[comp2];
    [comp2][bg3]overlay=x='-t*10':y=0[comp3];
    [comp3][sl]overlay=x=800:y=200:enable='between(t,0,5)'[comp4];
    [comp4][dust]overlay=x='540+sin(t*50)*10':y='100+t*30':enable='between(t,0,5)'[comp5];
    [comp5]fade=t=in:st=0:d=1,fade=t=out:st=4.5:d=0.5[v]
  " \
  -map "[v]" -map 6:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 5 \
  "$SCENES/scene_01.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 2: Walk to Rift (5-11s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_ground_parallax_1.0.png" \
  -loop 1 -i "$ASSETS/props/prop_rift_purple_glow.png" \
  -loop 1 -i "$ASSETS/particles/fx_glitch_square_purple.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_walk_1.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_walk_2.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_reach.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_idle_front.png" \
  -i "$AUDIO/narration/n02_walk.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[bg];
    [1:v]scale=200:200,format=rgba[rift];
    [2:v]scale=24:24,format=rgba[parts];
    [3:v]scale=200:400,format=rgba[w1];
    [4:v]scale=200:400,format=rgba[w2];
    [5:v]scale=200:400,format=rgba[reach];
    [6:v]scale=200:400,format=rgba[idle];
    [bg][rift]overlay=x=440:y=1000[bg2];
    [bg2][w1]overlay=x='if(lt(t,5.5),200+t*50,if(lt(t,8),540,540))':y=1300[bg3];
    [bg3][w2]overlay=x='if(lt(t,5.5),200+t*50,if(lt(t,8),540,540))':y=1300:enable='gt(mod(t,0.2),0.1)'[bg4];
    [bg4][reach]overlay=x=540:y=1300:enable='between(t,8,8.3)'[bg5];
    [bg5][idle]overlay=x=540:y=1300:enable='gte(t,8.3)'[bg6];
    [bg6][parts]overlay=x='540+sin(t*200)*10':y='1200-t*40':enable='between(t,0,6)'[v]
  " \
  -map "[v]" -map 7:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 6 \
  "$SCENES/scene_02.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 3: Reality Warp Transition (11-18s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_void_parallax_0.0.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_structures_parallax_0.3.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_codeblocks_parallax_0.6.png" \
  -loop 1 -i "$ASSETS/props/prop_neon_purple_strips.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_dash.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_idle_front.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_reach.png" \
  -i "$AUDIO/narration/n03_warp.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[void];
    [1:v]scale=${W}:${H},format=rgba[structs];
    [2:v]scale=${W}:${H},format=rgba[code];
    [3:v]scale=${W}:${H},format=rgba[neon];
    [4:v]scale=200:400,format=rgba[dash];
    [5:v]scale=200:400,format=rgba[idle];
    [6:v]scale=200:400,format=rgba[reach];
    [void][structs]overlay=x='t*2':y=0:enable='gte(t,1)'[vs1];
    [vs1][code]overlay=x='t*5':y=0:enable='gte(t,2)'[vs2];
    [vs2][neon]overlay=x=0:y=0:enable='gte(t,2)'[vs3];
    [vs3][dash]overlay=x=540:y='1920-t*600':enable='between(t,0,0.1)'[vs4];
    [vs4][idle]overlay=x=540:y=1500:enable='between(t,0.1,1)'[vs5];
    [vs5][reach]overlay=x=400:y=1400:enable='between(t,1,1.2)'[vs6];
    [vs6][idle]overlay=x=540:y=1500:enable='gte(t,1.2)'[v]
  " \
  -map "[v]" -map 7:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 7 \
  "$SCENES/scene_03.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 4: Corrupted Navigation (18-25s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_void_parallax_0.0.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_codeblocks_parallax_0.6.png" \
  -loop 1 -i "$ASSETS/props/prop_error_texture_animated.png" \
  -loop 1 -i "$ASSETS/particles/fx_glitch_particle_purple.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_walk_1.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_walk_2.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_crouch.png" \
  -loop 1 -i "$ASSETS/characters/corrupted_entity_idle.png" \
  -i "$AUDIO/narration/n04_navigate.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[void];
    [1:v]scale=${W}:${H},format=rgba[code];
    [2:v]scale=200:200,format=rgba[error];
    [3:v]scale=30:30,format=rgba[eparts];
    [4:v]scale=200:400,format=rgba[w1];
    [5:v]scale=200:400,format=rgba[w2];
    [6:v]scale=200:400,format=rgba[crouch];
    [7:v]scale=280:480,format=rgba[entity];
    [void][code]overlay=x='t*3':y=0[vc1];
    [vc1][error]overlay=x=200:y=600:enable='gte(t,0)'[vc2];
    [vc2][entity]overlay=x=900:y=400:enable='gte(t,0)'[vc3];
    [vc3][w1]overlay=x='540-t*100':y='1500-t*300':enable='between(t,0,3)'[vc4];
    [vc4][w2]overlay=x='540-t*100':y='1500-t*300':enable='between(t,0,3):gt(mod(t,0.2),0.1)'[vc5];
    [vc5][crouch]overlay=x=400:y=1100:enable='between(t,3,3.2)'[vc6];
    [vc6][eparts]overlay=x='900+sin(t*100)*5':y='400-t*2':enable='gte(t,0)'[v]
  " \
  -map "[v]" -map 10:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 7 \
  "$SCENES/scene_04.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 5: Console Discovery (25-32s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_void_parallax_0.0.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_codeblocks_parallax_0.6.png" \
  -loop 1 -i "$ASSETS/props/prop_corrupted_console.png" \
  -loop 1 -i "$ASSETS/ui/ui_console_log_project.png" \
  -loop 1 -i "$ASSETS/particles/fx_code_fragment.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_reach.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_crouch.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_idle_front.png" \
  -i "$AUDIO/narration/n05_console.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[void];
    [1:v]scale=${W}:${H},format=rgba[code];
    [2:v]scale=300:250,format=rgba[console];
    [3:v]scale=230:150,format=rgba[screen];
    [4:v]scale=40:24,format=rgba[cparts];
    [5:v]scale=200:400,format=rgba[reach];
    [6:v]scale=200:400,format=rgba[crouch];
    [7:v]scale=200:400,format=rgba[idle];
    [void][code]overlay=x=0:y=0[vc1];
    [vc1][console]overlay=x=400:y=850:enable='gte(t,0)'[vc2];
    [vc2][screen]overlay=x=400:y=700:enable='between(t,1,4)'[vc3];
    [vc3][cparts]overlay=x='540+sin(t*50)*20':y='850-t*40':enable='between(t,1,4)'[vc4];
    [vc4][reach]overlay=x=400:y=1100:enable='between(t,0,0.3)'[vc5];
    [vc5][crouch]overlay=x=400:y=1100:enable='between(t,0.3,0.7)'[vc6];
    [vc6][idle]overlay=x=400:y=1100:enable='gte(t,0.7)'[v]
  " \
  -map "[v]" -map 8:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 7 \
  "$SCENES/scene_05.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 6: Entity Charge & Escape (32-38s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_void_parallax_0.0.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_rift_codeblocks_parallax_0.6.png" \
  -loop 1 -i "$ASSETS/props/prop_console_activation_sequence.png" \
  -loop 1 -i "$ASSETS/particles/fx_symbol_rising.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_dash.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_crouch.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_idle_front.png" \
  -loop 1 -i "$ASSETS/characters/corrupted_entity_charge.png" \
  -loop 1 -i "$ASSETS/characters/corrupted_entity_idle.png" \
  -i "$AUDIO/narration/n06_charge.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[void];
    [1:v]scale=${W}:${H},format=rgba[code];
    [2:v]scale=300:250,format=rgba[console];
    [3:v]scale=40:40,format=rgba[sparts];
    [4:v]scale=200:400,format=rgba[dash];
    [5:v]scale=200:400,format=rgba[crouch];
    [6:v]scale=200:400,format=rgba[idle];
    [7:v]scale=280:480,format=rgba[echarge];
    [8:v]scale=280:480,format=rgba[eidle];
    [void][code]overlay=x=0:y=0[vc1];
    [vc1][console]overlay=x=400:y=850[vc2];
    [vc2][sparts]overlay=x='540+sin(t*200)*30':y='850-t*60':enable='between(t,0,3)'[vc3];
    [vc3][idle]overlay=x=400:y=1100:enable='between(t,0,0.5)'[vc4];
    [vc4][dash]overlay=x='400-t*300':y='1100+t*200':enable='between(t,0.5,0.8)'[vc5];
    [vc5][crouch]overlay=x=200:y=1300:enable='between(t,0.8,1.1)'[vc6];
    [vc6][idle]overlay=x=200:y=1300:enable='gte(t,1.1)'[vc7];
    [vc7][echarge]overlay=x='900-t*400':y='400+t*600':enable='between(t,0.5,1)'[vc8];
    [vc8][eidle]overlay=x=500:y=1150:enable='between(t,1,1.2)'[vc9];
    [vc9][eidle]overlay=x=900:y=400:enable='gte(t,1.2)':opacity=0.3[v]
  " \
  -map "[v]" -map 10:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 6 \
  "$SCENES/scene_06.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 7: Escape Reality Restored (38-44s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_sky_fog_parallax_0.0.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_structures_parallax_0.2.png" \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_ground_parallax_1.0.png" \
  -loop 1 -i "$ASSETS/props/prop_broken_admin_badge_glow.png" \
  -loop 1 -i "$ASSETS/particles/fx_gold_mote.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_walk_1.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_walk_2.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_crouch.png" \
  -loop 1 -i "$ASSETS/characters/protagonist_idle_front.png" \
  -i "$AUDIO/narration/n07_escape.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},format=rgba[sky];
    [1:v]scale=${W}:${H},format=rgba[structs];
    [2:v]scale=${W}:${H},format=rgba[ground];
    [3:v]scale=150:150,format=rgba[badge];
    [4:v]scale=20:20,format=rgba[gparts];
    [5:v]scale=200:400,format=rgba[w1];
    [6:v]scale=200:400,format=rgba[w2];
    [7:v]scale=200:400,format=rgba[crouch];
    [8:v]scale=200:400,format=rgba[idle];
    [sky][structs]overlay=x='t*0.5':y=0:enable='gte(t,0)'[vs1];
    [vs1][ground]overlay=x='t*10':y=0:enable='gte(t,0)'[vs2];
    [vs2][badge]overlay=x=460:y=1300:enable='gte(t,0)'[vs3];
    [vs3][w1]overlay=x='200+t*30':y=1300:enable='between(t,0,2)'[vs4];
    [vs4][w2]overlay=x='200+t*30':y=1300:enable='between(t,0,2):gt(mod(t,0.2),0.1)'[vs5];
    [vs5][crouch]overlay=x=400:y=1300:enable='between(t,2,2.3)'[vs6];
    [vs6][idle]overlay=x=400:y=1300:enable='gte(t,2.3)'[vs7];
    [vs7][gparts]overlay=x='540+sin(t*50)*10':y='1400-t*20':enable='gte(t,0)'[v]
  " \
  -map "[v]" -map 9:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 6 \
  "$SCENES/scene_07.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 8: Item Closeup Revelation (44-50s) ==="
ffmpeg -y \
  -loop 1 -i "$ASSETS/backgrounds/bg_abandoned_ground_parallax_1.0.png" \
  -loop 1 -i "$ASSETS/props/prop_broken_admin_badge_hero.png" \
  -loop 1 -i "$ASSETS/particles/fx_gold_mote_large.png" \
  -i "$AUDIO/narration/n08_item.wav" \
  -filter_complex "
    [0:v]scale=${W}:${H},boxblur=20,format=rgba[bg];
    [1:v]scale=300:300,format=rgba[badge];
    [2:v]scale=40:40,format=rgba[gparts];
    [bg][badge]overlay=x=390:y=810:enable='gte(t,0)'[vb1];
    [vb1][gparts]overlay=x='540+sin(t*30)*15':y='960-t*15':enable='gte(t,0)'[v]
  " \
  -map "[v]" -map 3:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 6 \
  "$SCENES/scene_08.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 9: Closing Text (50-55s) ==="
ffmpeg -y \
  -f lavfi -i "color=c=black:s=${W}x${H}:d=5:r=$FPS" \
  -i "$AUDIO/narration/n09_closing.wav" \
  -filter_complex "
    [0:v]format=rgba[black];
    [black]drawtext=
      text='What\\'s YOUR Roblox story?':
      fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:
      fontsize=96:
      fontcolor=white:
      x=(w-text_w)/2:
      y=(h-text_h)/2:
      enable='between(t,0.5,5)':
      alpha='if(lt(t,1), (t-0.5)/0.5, if(gt(t,4.5), (5-t)/0.5, 1))'[t1];
    [t1]drawtext=
      text='The truth is out there...':
      fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf:
      fontsize=36:
      fontcolor=gold:
      x=(w-text_w)/2:
      y=(h-text_h)/2+140:
      enable='between(t,1.5,5)':
      alpha='if(lt(t,2), (t-1.5)/0.5, if(gt(t,4.5), (5-t)/0.5, 1))'[v]
  " \
  -map "[v]" -map 1:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 5 \
  "$SCENES/scene_09.mp4" 2>&1 | tail -3

echo "=== Rendering Scene 10: Credits (55-57s) ==="
ffmpeg -y \
  -f lavfi -i "color=c=black:s=${W}x${H}:d=2:r=$FPS" \
  -i "$AUDIO/narration/n09_closing.wav" \
  -filter_complex "
    [0:v]format=rgba[black];
    [black]drawtext=
      text='Directed by AI  •  Created with Kokoro TTS':
      fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:
      fontsize=24:
      fontcolor=gray:
      x=(w-text_w)/2:
      y=(h-text_h)/2:
      enable='between(t,0,2)':
      alpha='if(lt(t,0.5), t/0.5, 1)'[v]
  " \
  -map "[v]" -map 1:a \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -r $FPS -t 2 \
  "$SCENES/scene_10.mp4" 2>&1 | tail -3

echo "=== Concatenating All Scenes ==="
cat > /tmp/scene_list.txt << 'EOF'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_01.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_02.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_03.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_04.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_05.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_06.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_07.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_08.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_09.mp4'
file '/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/scenes/scene_10.mp4'
EOF

ffmpeg -y -f concat -safe 0 -i /tmp/scene_list.txt \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  "$OUTPUT/roblox_mystery_lore_FULL_ANIMATED.mp4" 2>&1 | tail -5

echo "=== Creating Platform Variants ==="
ffmpeg -y -i "$OUTPUT/roblox_mystery_lore_FULL_ANIMATED.mp4" \
  -vf "scale=1080:1920" -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k \
  "$OUTPUT/roblox_tiktok.mp4"

ffmpeg -y -i "$OUTPUT/roblox_mystery_lore_FULL_ANIMATED.mp4" \
  -vf "scale=1080:1920,fps=60" -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k \
  "$OUTPUT/roblox_shorts.mp4"

ffmpeg -y -i "$OUTPUT/roblox_mystery_lore_FULL_ANIMATED.mp4" \
  -vf "scale=1080:1920,fps=30" -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 128k \
  "$OUTPUT/roblox_reels.mp4"

echo "=== DONE ==="
ls -lh "$OUTPUT/"