import subprocess, os

BASE = "/root/AI-Projects/vidgen-compound-interest"
OUT = os.path.join(BASE, "renders/final_720x1280.mp4")

# Scene durations from audio
durs = [2.878083, 6.757375, 5.225917, 6.841083, 3.055750]
frames = [int(d*30) for d in durs]  # 30 fps

print(f"Frames per scene: {frames}")
print(f"Total frames: {sum(frames)}")

# Generate each segment with zoompan
for i, (dur, fr) in enumerate(zip(durs, frames), 1):
    img = os.path.join(BASE, f"scenes/scene_{i}.png")
    aud = os.path.join(BASE, f"audio/narration_{i}.wav")
    seg = os.path.join(BASE, f"renders/seg{i}.mp4")
    
    # zoompan: z='if(lte(zoom,1.15),zoom+0.0008,1.15)' - zoom from 1.0 to 1.15
    zoom_step = 0.15 / fr
    zoom_expr = f"if(lte(zoom,1.15),zoom+{zoom_step:.6f},1.15)"
    
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-i", img,
        "-i", aud,
        "-filter_complex", f"[0:v]zoompan=z='{zoom_expr}':d={fr}:s=720x1280,fps=30[v]",
        "-map", "[v]", "-map", "1:a",
        "-c:v", "libx264", "-c:a", "aac", "-b:a", "128k",
        "-pix_fmt", "yuv420p", "-shortest", seg
    ]
    print(f"Rendering segment {i}...")
    subprocess.run(cmd, check=True)

# Concat with crossfade
# offsets for xfade
offsets = [sum(durs[:i]) - 0.5 for i in range(1, 5)]

inputs = " ".join([f"-i {BASE}/renders/seg{i}.mp4" for i in range(1,6)])

filter_parts = []
prev = "0:v"
for i, offset in enumerate(offsets, 1):
    filter_parts.append(f"[{prev}][{i}:v]xfade=transition=fade:duration=0.5:offset={offset:.6f}[v{i}]")
    prev = f"v{i}"

# audio mix
filter_parts.append("[0:a][1:a][2:a][3:a][4:a]amix=inputs=5:duration=longest[a]")

filter_complex = "; ".join(filter_parts)
print(f"Filter: {filter_complex}")

cmd = [
    "ffmpeg", "-y",
    *[f for pair in [(f"-i {BASE}/renders/seg{i}.mp4").split() for i in range(1,6)] for f in pair],
    "-filter_complex", filter_complex,
    "-map", "[v4]", "-map", "[a]",
    "-c:v", "libx264", "-c:a", "aac", "-b:a", "128k",
    "-pix_fmt", "yuv420p", OUT
]
print("Concatenating...")
subprocess.run(cmd, check=True)
print(f"DONE: {OUT}")
