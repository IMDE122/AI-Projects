# IMDE AI Studio - Setup Guide

## Overview

This guide covers installing and configuring IMDE AI Studio for local and cloud AI generation.

## Prerequisites

### System Requirements

**Minimum:**
- 8 GB RAM
- 10 GB free disk space
- Modern browser (Chrome 113+, Firefox 114+, Edge 113+, Safari 16.4+)

**Recommended:**
- 16+ GB RAM
- 50+ GB free disk space (for local models)
- NVIDIA GPU with 8+ GB VRAM (for local GPU inference)
- Android device with ARM64 processor (for native mobile inference)

### Software Dependencies

- Python 3.11+
- Node.js 18+
- Docker (optional, for containerized deployment)
- ComfyUI (optional, for workflow execution)

---

## Backend Setup

### 1. Clone Repository

```bash
git clone https://github.com/IMDE122/openmontage-studio.git
cd openmontage-studio
```

### 2. Python Environment

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/macOS
# venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your API keys:

```bash
# Required for cloud providers (at least one)
FAL_KEY=your_fal_ai_key
HEYGEN_API_KEY=your_heygen_key
GEMINI_API_KEY=your_gemini_key
OPENAI_API_KEY=your_openai_key
BFL_API_KEY=your_bfl_key
RECRAFT_API_KEY=your_recraft_key
IDEOGRAM_API_KEY=your_ideogram_key
FREE_LLM_API_KEY=your_freellmapi_key

# ComfyUI (optional)
COMFYUI_SERVER_URL=http://localhost:8188

# Android Bridge (optional)
ANDROID_BRIDGE_ENABLED=true
ANDROID_BRIDGE_PORT=8081
```

### 4. Run Backend

```bash
python backend.py
```

Backend will be available at:
- API: http://localhost:8000
- Docs: http://localhost:8000/docs
- WebSocket: ws://localhost:8000/ws

---

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Development Server

```bash
npm run dev
```

Frontend will be available at http://localhost:3000

### 3. Production Build

```bash
npm run build
```

Output in `dist/` directory.

---

## ComfyUI Setup (Optional)

For local workflow execution:

```bash
# Install ComfyUI
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI
pip install -r requirements.txt

# Download models (WAN 2.2)
# Place in ComfyUI/models/checkpoints/ or /models/diffusion_models/

# Run ComfyUI
python main.py --listen --port 8188
```

### Required Models for WAN 2.2

Place in ComfyUI model directories:

```
models/checkpoints/
  - umt5_xxl_fp8_e4m3fn_scaled.safetensors

models/diffusion_models/
  - wan2.2_t2v_high_noise_14B_fp8_scaled.safetensors
  - wan2.2_t2v_low_noise_14B_fp8_scaled.safetensors
  - wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors
  - wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors

models/vae/
  - wan_2.1_vae.safetensors

models/loras/
  - wan2.2_t2v_lightx2v_4steps_lora_v1.1_high_noise.safetensors
  - wan2.2_t2v_lightx2v_4steps_lora_v1.1_low_noise.safetensors
  - wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors
  - wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors
```

---

## Android Companion App Setup

### 1. Prerequisites

- Android Studio (latest)
- Android NDK (r26+)
- Android device with API 24+ (Android 7.0)

### 2. Build Native Libraries

```bash
cd android-companion

# Build llama.cpp for Android
cd app/src/main/cpp
# Download llama.cpp source
git clone https://github.com/ggerganov/llama.cpp
cd llama.cpp
# Build with CMake for Android

# Build ONNX Runtime wrapper
# Requires ONNX Runtime Android AAR
```

### 3. Build APK

```bash
cd android-companion
./gradlew assembleDebug
```

Output: `app/build/outputs/apk/debug/app-debug.apk`

### 4. Install on Device

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

### 5. Grant Permissions

On Android device, grant:
- Storage access (for model files)
- Network access (for bridge communication)
- Battery optimization disable (for background inference)

---

## Docker Deployment (Production)

### 1. Build Images

```bash
docker-compose --profile production build
```

### 2. Run Services

```bash
docker-compose --profile production up -d
```

Services:
- Frontend: http://localhost
- Backend API: http://localhost:8000
- Backend Docs: http://localhost:8000/docs

### 3. With ComfyUI

```bash
docker-compose --profile full up -d
```

---

## Local Model Setup

### Downloading Models

#### GGUF Models (for llama.cpp / Android)

```bash
# Create models directory
mkdir -p models

# Download GGUF models
cd models

# Llama 3.2 3B Instruct (Q4_K_M)
wget https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf

# Mistral 7B Instruct v0.3 (Q4_K_M)
wget https://huggingface.co/bartowski/Mistral-7B-Instruct-v0.3-GGUF/resolve/main/Mistral-7B-Instruct-v0.3-Q4_K_M.gguf

# Phi-3.5 Mini Instruct (Q4_K_M)
wget https://huggingface.co/bartowski/Phi-3.5-mini-instruct-GGUF/resolve/main/Phi-3.5-mini-instruct-Q4_K_M.gguf
```

#### ONNX Models (for Browser WebGPU)

```bash
# SDXL ONNX
wget https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/tree/main/onnx

# FLUX Schnell ONNX
wget https://huggingface.co/black-forest-labs/FLUX.1-schnell/tree/main/onnx
```

### Model Directory Structure

```
models/
├── llama-3.2-3b-instruct-q4_k_m.gguf
├── mistral-7b-instruct-v0.3-q4_k_m.gguf
├── phi-3.5-mini-instruct-q4_k_m.gguf
├── sdxl-onnx/
│   ├── unet.onnx
│   ├── vae_encoder.onnx
│   ├── vae_decoder.onnx
│   ├── text_encoder.onnx
│   └── text_encoder_2.onnx
└── flux-schnell-onnx/
    ├── flux_schell.onnx
    └── ...
```

---

## Configuration Reference

### Backend Settings

| Setting | Description | Default |
|---------|-------------|---------|
| `HOST` | Server bind address | `0.0.0.0` |
| `PORT` | Server port | `8000` |
| `DEBUG` | Debug mode | `true` |
| `DATABASE_URL` | SQLite database path | `sqlite:///./data/imde.db` |

### Android Bridge Settings

| Setting | Description | Default |
|---------|-------------|---------|
| `ANDROID_BRIDGE_ENABLED` | Enable Android bridge | `true` |
| `ANDROID_BRIDGE_PORT` | HTTP bridge port | `8081` |
| `ANDROID_WS_PORT` | WebSocket bridge port | `8082` |

### Frontend Environment

```bash
# .env in frontend/
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

---

## Verification

### 1. Check Backend Health

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "backend": {"status": "running", "version": "1.0.0"},
  "registry": {...},
  "pipelines": {...}
}
```

### 2. Check Frontend

Open http://localhost:3000 (dev) or http://localhost (prod)

### 3. Test Generation

```bash
# Test video generation
curl -X POST http://localhost:8000/api/generate/video \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A test video", "model": "auto"}'

# Test image generation
curl -X POST http://localhost:8000/api/generate/image \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A test image", "model": "auto"}'
```

### 4. Check Android Bridge

```bash
curl http://localhost:8081/health
```

### 5. Verify WebGPU Support

Open Chrome DevTools Console:
```javascript
navigator.gpu?.requestAdapter().then(adapter => {
  console.log('WebGPU:', adapter?.name);
});
```

---

## Troubleshooting

### Common Issues

**Backend won't start:**
- Check Python version (3.11+)
- Verify virtual environment activated
- Check port 8000 not in use
- Check `.env` file exists and has valid keys

**Frontend build fails:**
- Clear `node_modules` and reinstall
- Check Node.js version (18+)
- Check for TypeScript errors

**ComfyUI connection fails:**
- Verify ComfyUI running on port 8188
- Check firewall settings
- Verify model files in correct directories

**Android bridge not connecting:**
- Check USB debugging enabled
- Verify app installed and running
- Check network connectivity (same WiFi or USB tethering)
- Check Android logcat for errors

**WebGPU not working:**
- Use Chrome 113+ or Edge 113+
- Enable `chrome://flags/#enable-unsafe-webgpu`
- Check `navigator.gpu` in console
- Update GPU drivers

**Out of memory errors:**
- Reduce batch size / model size
- Close other applications
- Use smaller quantization (Q4 instead of Q8)
- Enable swap file

---

## Performance Optimization

### Backend
- Use SSD for model storage
- Increase swap space (4-8 GB)
- Use `uvicorn --workers 4` for production

### Frontend
- Enable gzip compression in nginx
- Use CDN for static assets
- Enable browser caching

### Android
- Use Q4_K_M quantization for best speed/quality
- Disable battery optimization for app
- Use USB connection for fastest bridge

---

## Security Considerations

- Never commit API keys to git
- Use HTTPS in production
- Restrict CORS origins in production
- Enable authentication for production deployments
- Regularly update dependencies
- Monitor audit logs

---

## Next Steps

1. Configure your preferred cloud providers
2. Download local models for offline use
3. Set up ComfyUI for advanced workflows
4. Install Android companion app for mobile inference
5. Explore the Model Library and Pipeline features
6. Check [Architecture Documentation](ARCHITECTURE.md) for system details