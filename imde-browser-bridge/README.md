# IMDE Browser Bridge

A WebSocket/HTTP bridge connecting browsers to the IMDE agent ecosystem, with integrated **SmolVLM2 vision model**, **Kokoro TTS**, and **automated file analysis**.

## Quick Start

```bash
/bridge
```

Or manually:
```bash
cd ~/imde-browser-bridge
./start.sh
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    IMDE BROWSER BRIDGE                          │
│                        Port 8765                                │
├─────────────────────────────────────────────────────────────────┤
│  HTTP API          │  WebSocket        │  File Watcher         │
│  /api/upload       │  Real-time chat   │  Auto-analyze uploads │
│  /api/download     │  Agent tasks      │  SmolVLM2 vision      │
│  /api/files        │  Screen streaming │  Video understanding  │
│  /api/status       │  Skill/Tool exec  │  Kokoro TTS           │
└─────────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
   ┌─────────────┐    ┌─────────────┐     ┌─────────────┐
   │ SmolVLM2    │    │ llama.cpp   │     │ sherpa-onnx │
   │ Vision      │    │ Server      │     │ Kokoro TTS  │
   │ Port 8080   │    │ (GGUF)      │     │ (int8 ONNX) │
   └─────────────┘    └─────────────┘     └─────────────┘
```

## Endpoints

| Protocol | URL | Description |
|----------|-----|-------------|
| HTTP | http://localhost:8765 | Main server & web client |
| HTTP | http://localhost:8765/api/status | Server status + ecosystem info |
| HTTP | http://localhost:8765/api/files | List uploaded files |
| HTTP | http://localhost:8765/api/upload | Upload files (multipart/form-data) |
| HTTP | http://localhost:8765/api/download/:filename | Download file |
| HTTP | http://localhost:8765/api/execute | Execute skill or tool |
| WebSocket | ws://localhost:8765 | Real-time communication |

## Enhanced Features

### 🎨 SmolVLM2 Vision Model (Local)
- **Model**: SmolVLM2-500M-Video-Instruct (GGUF Q8_0)
- **Server**: llama.cpp on port 8080
- **Capabilities**: Image description, video frame analysis, visual Q&A
- **Integration**: Auto-analyzes uploaded images/videos via file watcher

### 🎙️ Kokoro TTS (Default Engine)
- **Engine**: sherpa-onnx with Kokoro v1.1 int8 quantized model
- **Model**: `/root/tts/kokoro-int8-multi-lang-v1_1/` (114MB)
- **Voices**: Multiple speakers (0=default female, 1=male, etc.)
- **Speed**: Configurable (1.0 default)
- **Output**: 24kHz mono WAV
- **Usage**: `analyzer.generate_tts("text", speaker=0, speed=1.0)`

### 📁 Automated File Watcher & Analyzer
**File**: `file-watcher.py`

Monitors `uploads/` and `downloads/` directories for new files:

| File Type | Analysis |
|-----------|----------|
| **Images** (jpg, png, webp, etc.) | ffprobe metadata + SmolVLM2 visual description |
| **Videos** (mp4, mov, webm, etc.) | ffprobe + video-understand (frames + transcript) + SmolVLM2 frame analysis |
| **Audio** (mp3, wav, flac, etc.) | ffprobe metadata |
| **Documents** (pdf, txt, md, json, code) | Text extraction + preview |
| **Archives** (zip, tar, gz) | Basic metadata |

**Run modes**:
```bash
# Scan existing files once
python3 file-watcher.py --scan

# Watch for new files continuously (default)
python3 file-watcher.py --watch
```

### 🎬 Video Understanding Skill
- **Location**: `.claude/skills/video-understand/scripts/understand_video.py`
- **Features**: Frame extraction (fps=1), Whisper transcription, scene detection
- **Output**: JSON with frames, transcript, text summary

## Directory Structure

```
~/imde-browser-bridge/
├── README.md
├── SETUP.md
├── start.sh                 # Startup script
├── diagnose.sh              # Diagnostic script
├── file-watcher.py          # Enhanced file analyzer + watcher
├── uploads/                 # Files uploaded TO the bridge (auto-analyzed)
├── downloads/               # Files downloaded FROM the bridge
├── server/
│   ├── index.js             # Main server (Express + WebSocket)
│   └── package.json
├── client/
│   └── index.html           # Browser test client
├── skills/                  # Local skill files
├── temp/                    # Temporary files
├── public/                  # Static assets
└── .claude/skills/          # Video-understand skill
```

## WebSocket Messages

### Send to bridge:
```json
{"type": "custom_task", "task": "analyze the uploaded image and describe it"}
{"type": "execute_skill", "skillName": "video-understand", "params": {"file": "video.mp4"}}
{"type": "execute_tool", "toolName": "fal_media.py", "args": ["analyze", "video.mp4"]}
{"type": "run_agent_task", "task": "create video from description", "team": "full-project-team"}
{"type": "upload_complete", "fileId": "abc123", "originalName": "photo.jpg", "mimeType": "image/jpeg", "size": 12345}
{"type": "download_request", "filePath": "video.mp4"}
{"type": "scan_local", "paths": ["/some/path"], "recursive": true}
```

### Receive from bridge:
```json
{"type": "welcome", "clientId": 1, "serverTime": 1234567890}
{"type": "task_started", "taskId": 1234567890}
{"type": "custom_task_result", "result": {...}}
{"type": "skill_completed", "skillName": "...", "result": {...}}
{"type": "scan_results", "results": [...]}
{"type": "ecosystem_status", "data": {"agents": 9, "teams": 6, "skills": 424}}
```

## File Upload (HTTP)

```bash
# Single file
curl -X POST -F "files=@/path/to/image.jpg" http://localhost:8765/api/upload

# Multiple files
curl -X POST -F "files=@/path/to/video.mp4" -F "files=@/path/to/audio.mp3" http://localhost:8765/api/upload

# Response
{"success": true, "files": [{"fileId": "image.jpg", "originalName": "image.jpg", "mimeType": "image/jpeg", "size": 12345}]}
```

## File Download (HTTP)

```bash
# Download file
curl -O http://localhost:8765/api/download/video.mp4

# List all files
curl http://localhost:8765/api/files | jq .
```

## Execute Skills/Tools via REST

```bash
# Execute skill
curl -X POST http://localhost:8765/api/execute \
  -H "Content-Type: application/json" \
  -d '{"type": "skill", "name": "video-understand", "params": {"file": "uploads/video.mp4"}}'

# Execute tool
curl -X POST http://localhost:8765/api/execute \
  -H "Content-Type: application/json" \
  -d '{"type": "tool", "name": "fal_media.py", "params": {"args": ["analyze", "uploads/video.mp4"]}}'
```

## Environment

| Component | Version/Path |
|-----------|-------------|
| **Node.js** | 18+ |
| **Python** | 3.10+ |
| **llama.cpp** | SmolVLM2-500M-Video-Instruct-Q8_0.gguf (port 8080) |
| **sherpa-onnx** | 2.0.3 + Kokoro int8 multi-lang v1.1 |
| **FFmpeg** | Required (ffprobe, ffmpeg) |
| **Whisper** | Via video-understand skill |
| **IMDE Ecosystem** | `~/.claude/imde-ecosystem` |
| **Bridge Port** | 8765 (HTTP + WebSocket) |
| **Vision Port** | 8080 (llama-server) |

## Testing

```bash
# Run diagnostics
./diagnose.sh

# Test file watcher scan
python3 file-watcher.py --scan

# Open browser client
open http://localhost:8765
# or visit http://localhost:8765/client/index.html

# Test SmolVLM2 health
curl http://localhost:8080/health

# Test Kokoro TTS
python3 -c "
import sys; sys.path.insert(0, '.')
from file_watcher import FileAnalyzer
a = FileAnalyzer()
print(a.generate_tts('Hello from Kokoro TTS'))
"
```

## Current Working State (Backup: 2026-11-25)

✅ **Bridge Server**: Running on port 8765
✅ **SmolVLM2**: Running on port 8080 (CPU mode, GGUF Q8_0)
✅ **Kokoro TTS**: Integrated as default in file-watcher.py
✅ **File Watcher**: Tested with --scan mode
✅ **Video Understanding**: Available via skill
✅ **Uploads**: 10+ test files including generated dog+cat videos

## Backup

Working state backed up to:
```
/root/imde-browser-bridge-backup-20261125-022547.tar.gz
```

To restore:
```bash
cd /root
tar -xzf imde-browser-bridge-backup-20261125-022547.tar.gz -C imde-browser-bridge --strip-components=0
```