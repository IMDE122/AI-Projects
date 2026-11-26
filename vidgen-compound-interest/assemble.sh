#!/bin/bash
set -e

BASE="/root/AI-Projects/vidgen-compound-interest"
OUT="$BASE/renders/final_720x1280.mp4"

# Get audio durations
dur1=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$BASE/audio/narration_1.wav")
dur2=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$BASE/audio/narration_2.wav")
dur3=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$BASE/audio/narration_3.wav")
dur4=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$BASE/audio/narration_4.wav")
dur5=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$BASE/audio/narration_5.wav")

echo "Durations: $dur1 $dur2 $dur3 $dur4 $dur5"

# Create video segments with Ken Burns zoompan + audio
# zoompan: zoom from 1.0 to 1.15 over duration, fps=30
ffmpeg -y -loop 1 -i "$BASE/scenes/scene_1.png" -i "$BASE/audio/narration_1.wav" \
  -filter_complex "[0:v]zoompan=z='min(zoom+0.0008,1.15)':d=150:s=720x1280,fps=30[v]" \
  -map "[v]" -map "1:a" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -shortest "$BASE/renders/seg1.mp4"

ffmpeg -y -loop 1 -i "$BASE/scenes/scene_2.png" -i "$BASE/audio/narration_2.wav" \
  -filter_complex "[0:v]zoompan=z='min(zoom+0.0004,1.12)':d=$(echo "$dur2*30" | bc -l | cut -d. -f1):s=720x1280,fps=30[v]" \
  -map "[v]" -map "1:a" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -shortest "$BASE/renders/seg2.mp4"

ffmpeg -y -loop 1 -i "$BASE/scenes/scene_3.png" -i "$BASE/audio/narration_3.wav" \
  -filter_complex "[0:v]zoompan=z='min(zoom+0.0004,1.12)':d=$(echo "$dur3*30" | bc -l | cut -d. -f1):s=720x1280,fps=30[v]" \
  -map "[v]" -map "1:a" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -shortest "$BASE/renders/seg3.mp4"

ffmpeg -y -loop 1 -i "$BASE/scenes/scene_4.png" -i "$BASE/audio/narration_4.wav" \
  -filter_complex "[0:v]zoompan=z='min(zoom+0.0004,1.12)':d=$(echo "$dur4*30" | bc -l | cut -d. -f1):s=720x1280,fps=30[v]" \
  -map "[v]" -map "1:a" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -shortest "$BASE/renders/seg4.mp4"

ffmpeg -y -loop 1 -i "$BASE/scenes/scene_5.png" -i "$BASE/audio/narration_5.wav" \
  -filter_complex "[0:v]zoompan=z='min(zoom+0.0008,1.15)':d=$(echo "$dur5*30" | bc -l | cut -d. -f1):s=720x1280,fps=30[v]" \
  -map "[v]" -map "1:a" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -shortest "$BASE/renders/seg5.mp4"

# Concat with crossfade transitions
ffmpeg -y -i "$BASE/renders/seg1.mp4" -i "$BASE/renders/seg2.mp4" -i "$BASE/renders/seg3.mp4" -i "$BASE/renders/seg4.mp4" -i "$BASE/renders/seg5.mp4" \
  -filter_complex \
  "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=$(echo "$dur1-0.5" | bc -l)[v01]; \
   [v01][2:v]xfade=transition=fade:duration=0.5:offset=$(echo "$dur1+$dur2-1.0" | bc -l)[v012]; \
   [v012][3:v]xfade=transition=fade:duration=0.5:offset=$(echo "$dur1+$dur2+$dur3-1.5" | bc -l)[v0123]; \
   [v0123][4:v]xfade=transition=fade:duration=0.5:offset=$(echo "$dur1+$dur2+$dur3+$dur4-2.0" | bc -l)[v01234]; \
   [0:a][1:a][2:a][3:a][4:a]amix=inputs=5:duration=longest[a]" \
  -map "[v01234]" -map "[a]" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p "$OUT"

echo "Done: $OUT"
ls -la "$OUT"
