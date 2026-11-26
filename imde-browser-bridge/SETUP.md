# IMDE Browser Bridge - Enhanced Setup Guide

## Prerequisites

| Component | Minimum Version | Install Command |
|-----------|-----------------|-----------------|
| **Node.js** | 18+ | `apt-get install nodejs npm` |
| **Python** | 3.10+ | `apt-get install python3 python3-pip` |
| **FFmpeg** | 5.0+ | `apt-get install ffmpeg` |
| **llama.cpp** | Latest | See below |
| **sherpa-onnx** | 2.0.3+ | `pip3 install sherpa-onnx` |

## Complete Installation

### 1. System Dependencies (Ubuntu/Debian/Termux)
```bash
apt-get update && apt-get install -y \
  nodejs npm python3 python3-pip ffmpeg \
  curl wget git build-essential
```

### 2. Node.js Dependencies
```bash
cd ~/imde-browser-bridge/server
npm install
```

### 3. Python Dependencies
```bash
pip3 install --break-system-packages \
  watchdog requests numpy sherpa-onnx
```

### 4. llama.cpp (for SmolVLM2)
```bash
# Option A: Pre-built binary (Termux/Linux ARM64)
# Already available at /data/data/com.termux/files/usr/bin/llama-server

# Option B: Build from source
git clone https://github.com/ggerganov/llama.cpp
cd llama.cpp
make LLAMA_CURL=1
sudo cp llama-server /usr/local/bin/
```

### 5. SmolVLM2 Model (GGUF)
```bash
# Download via huggingface-cli (installed with transformers)
pip3 install huggingface_hub
huggingface-cli download ggml-org/SmolVLM2-500M-Video-Instruct-GGUF \
  --local-dir ~/.cache/huggingface/hub/models--ggml-org--SmolVLM2-500M-Video-Instruct-GGUF

# Or manual download:
# - SmolVLM2-500M-Video-Instruct-Q8_0.gguf (~500MB)
# - mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf (~100MB)
```

### 6. Kokoro TTS Model
```bash
# Download sherpa-onnx Kokoro int8 model
wget -O kokoro-int8-multi-lang-v1_1.tar.gz \
  https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_1.tar.gz
tar -xzf kokoro-int8-multi-lang-v1_1.tar.gz -C /root/tts/
# Verify: ls /root/tts/kokoro-int8-multi-lang-v1_1/model.int8.onnx
```

### 7. Video-Understand Skill (Whisper)
```bash
# Already included in .claude/skills/video-understand/
# Requires: pip3 install faster-whisper
pip3 install --break-system-packages faster-whisper
```

## Running All Services

### Terminal 1: Start SmolVLM2 Vision Server (port 8080)
```bash
llama-server \
  -m ~/.cache/huggingface/hub/models--ggml-org--SmolVLM2-500M-Video-Instruct-GGUF/snapshots/*/SmolVLM2-500M-Video-Instruct-Q8_0.gguf \
  --mmproj ~/.cache/huggingface/hub/models--ggml-org--SmolVLM2-500M-Video-Instruct-GGUF/snapshots/*/mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf \
  --host 127.0.0.1 --port 8080 --ctx-size 8192 --n-gpu-layers 99
```

### Terminal 2: Start IMDE Bridge Server (port 8765)
```bash
cd ~/imde-browser-bridge
./start.sh
# Or: node server/index.js
```

### Terminal 3: Start File Watcher (optional, for auto-analysis)
```bash
cd ~/imde-browser-bridge
python3 file-watcher.py --watch
# Or scan once: python3 file-watcher.py --scan
```

## Quick Start Commands

```bash
# One-liner to start everything (run in tmux/screen)
tmux new-session -d -s bridge 'cd ~/imde-browser-bridge && ./start.sh'
tmux split-window -h -t bridge 'llama-server -m ~/.cache/huggingface/hub/models--ggml-org--SmolVLM2-500M-Video-Instruct-GGUF/snapshots/*/SmolVLM2-500M-Video-Instruct-Q8_0.gguf --mmproj ~/.cache/huggingface/hub/models--ggml-org--SmolVLM2-500M-Video-Instruct-GGUF/snapshots/*/mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf --host 127.0.0.1 --port 8080 --ctx-size 8192'
tmux split-window -v -t bridge 'cd ~/imde-browser-bridge && python3 file-watcher.py --watch'
tmux attach -t bridge
```

## Verification Checklist

Run each command and verify ✅:

| Test | Command | Expected |
|------|---------|----------|
| Bridge HTTP | `curl -s http://localhost:8765/api/status \| jq .server` | `"IMDE Browser Bridge"` |
| Bridge WebSocket | `echo '{"type":"ping"}' \| websocat ws://localhost:8765` | `{"type":"pong",...}` |
| SmolVLM2 Health | `curl -s http://localhost:8080/health \| jq .status` | `"ok"` |
| SmolVLM2 Chat | `curl -s -X POST http://localhost:8080/v1/chat/completions -H "Content-Type: application/json" -d '{"model":"SmolVLM2-500M-Video-Instruct","messages":[{"role":"user","content":"Hi"}],"max_tokens":5}'` | JSON with choices |
| Kokoro TTS | `python3 -c "from file_watcher import FileAnalyzer; a=FileAnalyzer(); print(a.generate_tts('test'))"` | WAV file path |
| File Watcher Scan | `cd ~/imde-browser-bridge && python3 file-watcher.py --scan` | Analysis output |
| File Upload | `curl -X POST -F "files=@/etc/hosts" http://localhost:8765/api/upload` | Success JSON |
| File List | `curl -s http://localhost:8765/api/files \| jq '.files[0].name'` | Filename |
| Video Skill | `cd ~/imde-browser-bridge && python3 .claude/skills/video-understand/scripts/understand_video.py uploads/test-video.mp4 -m scene --max-frames 5 -q` | JSON with frames |

## Directory Structure After Setup

```
~/imde-browser-bridge/
├── README.md                      # This file
├── SETUP.md                       # This file
├── start.sh                       # Bridge startup script
├── diagnose.sh                    # Diagnostics
├── file-watcher.py                # Enhanced analyzer + watcher
├── uploads/                       # Auto-analyzed on upload
│   ├── *.jpg, *.mp4, *.txt, etc.
│   └── *_frames/                  # Extracted video frames
├── downloads/                     # Files served for download
├── server/
│   ├── index.js                   # Express + WebSocket server
│   ├── package.json
│   └── node_modules/
├── client/
│   └── index.html                 # Browser test client
├── skills/                        # Local .js skills
├── temp/                          # Temporary files
├── public/                        # Static assets
├── .claude/
│   └── skills/
│       └── video-understand/      # Frame extraction + Whisper
│           └── scripts/understand_video.py
└── BACKUP: /root/imde-browser-bridge-backup-20261125-022547.tar.gz
```

## IMDE Ecosystem Integration

The bridge auto-detects IMDE ecosystem at `~/.claude/imde-ecosystem/`:

```
~/.claude/imde-ecosystem/
├── registry/
│   ├── agents.json    # 9 agents
│   ├── teams.json     # 6 teams
│   └── skills.json    # 424 skills
├── agents/            # Agent definitions
├── teams/             # Team compositions
└── skills/            # Skill implementations
```

Bridge capabilities exposed:
- `list_agents`, `list_teams`, `list_skills`
- `execute_skill`, `execute_tool`, `run_agent_task`
- `custom_task` (full team workflow)

## Troubleshooting

### Port 8765 already in use
```bash
pkill -f "node.*index.js"
# Or: kill $(lsof -t -i:8765)
```

### Port 8080 already in use
```bash
pkill -f "llama-server"
```

### Node.js version too old
```bash
node --version  # Need v18+
# Update via nvm or apt
```

### SmolVLM2 model not found
```bash
ls ~/.cache/huggingface/hub/models--ggml-org--SmolVLM2-500M-Video-Instruct-GGUF/snapshots/
# Should show a directory with .gguf files
```

### Kokoro TTS not initializing
```bash
ls /root/tts/kokoro-int8-multi-lang-v1_1/model.int8.onnx
python3 -c "import sherpa_onnx; print(sherpa_onnx.__version__)"
```

### File watcher import errors
```bash
cd ~/imde-browser-bridge
python3 -c "import watchdog, requests, numpy, sherpa_onnx; print('OK')"
```

### Whisper not found (video-understand)
```bash
pip3 install --break-system-packages faster-whisper
# Also need: apt-get install ffmpeg (for ffprobe)
```

## Service Management

### Start all services
```bash
# Bridge
cd ~/imde-browser-bridge && ./start.sh &

# Vision
llama-server -m $MODEL --mmproj $MMPROJ --host 127.0.0.1 --port 8080 &

# Watcher
cd ~/imde-browser-bridge && python3 file-watcher.py --watch &
```

### Stop all services
```bash
pkill -f "node.*index.js"
pkill -f "llama-server"
pkill -f "file-watcher.py"
```

### Check status
```bash
# Bridge
curl -s http://localhost:8765/api/status | jq .

# Vision
curl -s http://localhost:8080/health | jq .

# Processes
ps aux | grep -E "(node.*index|llama-server|file-watcher)" | grep -v grep
```

## Backup & Restore

### Current backup
```
/root/imde-browser-bridge-backup-20261125-022547.tar.gz
```

### Create new backup
```bash
cd /root/imde-browser-bridge
tar -czf /root/imde-browser-bridge-backup-$(date +%Y%m%d-%H%M%S).tar.gz \
  --exclude='node_modules' --exclude='*.log' --exclude='*_frames' .
```

### Restore from backup
```bash
cd /root
rm -rf imde-browser-bridge
mkdir imde-browser-bridge
tar -xzf imde-browser-bridge-backup-20261125-022547.tar.gz -C imde-browser-bridge
cd imde-browser-bridge/server && npm install
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 8765 | Bridge server port |
| `HOME` | `/root` | Home directory |
| `IMDE_ECOSYSTEM` | `~/.claude/imde-ecosystem` | IMDE registry path |

## Known Working State (2026-11-25)

✅ **All services running and tested**:
- Bridge: HTTP + WebSocket on 8765
- SmolVLM2: llama.cpp server on 8080 (CPU, GGUF Q8_0)
- Kokoro TTS: sherpa-onnx 2.0.3 + int8 model (default in file-watcher)
- File Watcher: Auto-analyzes uploads with SmolVLM2 + video-understand
- Video Understanding: Frame extraction + Whisper transcription
- IMDE Ecosystem: 9 agents, 6 teams, 424 skills detected

## Next Steps

After setup, you can:
1. Open browser: `http://localhost:8765`
2. Upload files via web UI or `curl -F "files=@..." http://localhost:8765/api/upload`
3. Send tasks via WebSocket: `{"type":"custom_task","task":"describe this image"}`
4. Generate TTS: `python3 -c "from file_watcher import FileAnalyzer; FileAnalyzer().generate_tts('hello')"`
5. Run agent workflows: `{"type":"run_agent_task","task":"create video","team":"full-project-team"}`