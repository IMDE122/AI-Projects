import subprocess, os, json

# Narration chunks (text, filename, voice_id, scene)
narration_chunks = [
    ("They say every game has its secrets... but some secrets refuse to stay hidden.", "n01_intro", 30, 1),
    ("Especially when they're guarded by something that doesn't want to be found.", "n02_walk", 30, 2),
    ("Down here... the code speaks louder than words.", "n03_warp", 30, 3),
    ("They tried to lock it away. But curiosity... never dies.", "n04_navigate", 30, 4),
    ("Project... The last admin's final experiment.", "n05_console", 30, 5),
    ("Some doors should stay closed. But I'm not here to follow the rules.", "n06_charge", 30, 6),
    ("What started as curiosity... becomes a story only you can tell.", "n07_escape", 30, 7),
    ("The truth is out there. Waiting for someone curious enough to find it.", "n08_item", 30, 8),
    ("What's YOUR Roblox story? The truth is out there...", "n09_closing", 30, 9),
]

# Dialogue chunks (text, filename, voice_id, scene)
dialogue_chunks = [
    ("Something's down here...", "d03_internal", 10, 3),
    ("Project... I've heard rumors.", "d05_discovery", 10, 5),
    ("Whoa... easy!", "d06_reaction", 10, 6),
    ("You're not supposed to be here...", "d08_item", 10, 8),
]

base_dir = "/root/AI-Projects/imde-vidgen-v3.0/roblox-mystery-lore/audio"

print("=== Generating Narration (Voice 30) ===")
for text, fname, vid, scene in narration_chunks:
    out = f"{base_dir}/narration/{fname}.wav"
    cmd = ["python3", "/root/tts/kokoro.py", text, out, str(vid)]
    result = subprocess.run(cmd, capture_output=True, text=True)
    print(f"  [{scene}] {fname}: {result.stdout.strip()}")
    if result.stderr:
        for line in result.stderr.strip().split('\n'):
            if 'OOV' in line:
                print(f"    WARN: {line}")

print("\n=== Generating Dialogue (Voice 10) ===")
for text, fname, vid, scene in dialogue_chunks:
    out = f"{base_dir}/dialogue/{fname}.wav"
    cmd = ["python3", "/root/tts/kokoro.py", text, out, str(vid)]
    result = subprocess.run(cmd, capture_output=True, text=True)
    print(f"  [{scene}] {fname}: {result.stdout.strip()}")
    if result.stderr:
        for line in result.stderr.strip().split('\n'):
            if 'OOV' in line:
                print(f"    WARN: {line}")

print("\n=== Audio Generation Complete ===")
