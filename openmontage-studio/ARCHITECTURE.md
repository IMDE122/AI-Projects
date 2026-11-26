# IMDE AI Studio - Architecture Document

## Overview

IMDE AI Studio is a hybrid local/cloud AI execution platform for professional video, image, and audio generation. Built on the OpenMontage Studio foundation, it extends the architecture with Android-first local AI execution, adaptive execution routing, and a unified model library.

## Core Architecture Principles

1. **Phone-First**: Android local AI execution is the highest priority
2. **Hybrid Execution**: Local-first with cloud fallback, automatic route selection
3. **Real Implementation**: No mocks, no simulated success - every feature must connect to actual execution
4. **Professional Grade**: Production-ready architecture with observability, security, and testing
5. **OpenMontage Integration**: Extend existing OpenMontage tools, pipelines, and ComfyUI integration

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           IMDE AI Studio                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────────┐  │
│  │   Frontend       │  │   Backend        │  │   Execution Layer        │  │
│  │   (React/Vite)   │◄─►│   (FastAPI)      │◄─►│                          │  │
│  └──────────────────┘  └──────────────────┘  │  ┌────────────────────┐  │  │
│         │                    │               │  │ Adaptive Router    │  │  │
│         ▼                    ▼               │  └─────────┬──────────┘  │  │
│  ┌─────────────────────────────────────┐    │            │             │  │
│  │         Shared State & WS           │    │  ┌─────────▼──────────┐  │  │
│  └─────────────────────────────────────┘    │  │                    │  │  │
│                                              │  │  Execution Routes  │  │  │
│                                              │  │  ┌──────────────┐  │  │  │
│                                              │  │  │ Android      │  │  │  │
│                                              │  │  │ Native Bridge│  │  │  │
│                                              │  │  └──────────────┘  │  │  │
│                                              │  │  ┌──────────────┐  │  │  │
│                                              │  │  │ Browser      │  │  │  │
│                                              │  │  │ WebGPU/WASM  │  │  │  │
│                                              │  │  └──────────────┘  │  │  │
│                                              │  │  ┌──────────────┐  │  │  │
│                                              │  │  │ Localhost    │  │  │  │
│                                              │  │  │ Services     │  │  │  │
│                                              │  │  └──────────────┘  │  │  │
│                                              │  │  ┌──────────────┐  │  │  │
│                                              │  │  │ Connected    │  │  │  │
│                                              │  │  │ ComfyUI      │  │  │  │
│                                              │  │  └──────────────┘  │  │  │
│                                              │  │  ┌──────────────┐  │  │  │
│                                              │  │  │ Cloud        │  │  │  │
│                                              │  │  │ Providers    │  │  │  │
│                                              │  │  └──────────────┘  │  │  │
│                                              │  └────────────────────┘  │  │
│                                              └──────────────────────────┘  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Adaptive Execution Router
**Location**: `backend/adaptive_router.py`

Routes generation requests to the best available execution path based on:
- Device capabilities (WebGPU, WebAssembly, Android runtime)
- Model format compatibility (GGUF, ONNX, Safetensors, ComfyUI workflows)
- Available memory/storage
- Network connectivity
- Provider credentials

**Priority Order**:
1. Android Native Local Inference (llama.cpp, ONNX Runtime)
2. Browser Local Inference (WebGPU, WebAssembly)
3. Localhost Services (local ComfyUI, Ollama, LM Studio)
4. Connected ComfyUI Engine (remote/local network)
5. Cloud Providers (fal.ai, HeyGen, Gemini, FreeLLMAPI, etc.)

### 2. Android Runtime Bridge
**Location**: `android/` (separate module)

- **Native Companion**: Android app with llama.cpp/ONNX Runtime integration
- **Communication Bridge**: WebSocket/HTTP between webapp and native runtime
- **Model Management**: GGUF model discovery, validation, and loading
- **Lifecycle Management**: App lifecycle, memory management, runtime failures

### 3. Browser Inference Engine
**Location**: `frontend/src/inference/`

- **WebGPU Backend**: Primary for modern Android Chrome/Edge
- **WebAssembly Fallback**: CPU inference for unsupported devices
- **Model Loader**: ONNX Runtime Web, Transformers.js, MediaPipe
- **Capability Detection**: WebGPU support, memory limits, SIMD support

### 4. Unified Model Library
**Location**: `backend/model_library.py`, `frontend/src/model-library/`

- **Model Registry**: Local and cloud model metadata
- **Compatibility Matrix**: Model ↔ Runtime ↔ Device mapping
- **Metadata**: Architecture, format, quantization, memory requirements, license
- **Discovery**: Automatic local model scanning, cloud model catalog
- **Validation**: Format verification, checksum validation, test inference

### 5. Enhanced Backend (FastAPI)
**Location**: `backend/` (extends existing `backend.py`)

New modules:
- `adaptive_router.py` - Execution routing logic
- `model_library.py` - Model registry and management
- `android_bridge.py` - Android runtime communication
- `comfyui_integration.py` - Enhanced ComfyUI workflow execution
- `cloud_providers/` - Provider adapters (fal, heygen, gemini, freellmapi, etc.)
- `job_persistence.py` - Persistent job storage (SQLite/Redis)
- `security.py` - Credential management, validation, audit
- `websocket_manager.py` - Real-time status updates

### 6. Frontend Application (React/Vite)
**Location**: `frontend/` (replaces single `index.html`)

Structure:
```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/               # Page-level components
│   │   ├── Dashboard.tsx
│   │   ├── AIChat.tsx
│   │   ├── ImageGeneration.tsx
│   │   ├── VideoGeneration.tsx
│   │   ├── AudioGeneration.tsx
│   │   ├── ModelLibrary.tsx
│   │   ├── LocalAIManager.tsx
│   │   ├── ComfyUIWorkflows.tsx
│   │   ├── JobQueue.tsx
│   │   ├── History.tsx
│   │   ├── AssetLibrary.tsx
│   │   ├── ProviderManager.tsx
│   │   ├── DeviceDiagnostics.tsx
│   │   └── Settings.tsx
│   ├── hooks/               # Custom React hooks
│   ├── services/            # API clients, WebSocket
│   ├── inference/           # Browser inference engine
│   ├── store/               # State management (Zustand/Redux)
│   ├── styles/              # Design system, Tailwind config
│   └── utils/               # Helpers
├── public/                  # Static assets, manifest, SW
└── index.html
```

### 7. Design System
**Location**: `frontend/src/styles/`

- **Color Tokens**: OKLCH-based semantic tokens (deep navy, indigo, purple, electric blue)
- **Typography**: Space Grotesk (display) + Inter (body)
- **Spacing**: 4px base unit, consistent scale
- **Components**: Button, Input, Card, Modal, Badge, Toast, Progress, etc.
- **Animations**: Purposeful, reduced-motion respecting
- **Responsive**: Mobile-first, breakpoints at 640, 768, 1024, 1280

### 8. ComfyUI Integration
**Location**: `backend/comfyui_integration.py`

Extends existing OpenMontage ComfyUI tools with:
- Workflow queue management
- Real-time progress via WebSocket
- Job history and artifact retrieval
- Custom workflow support
- Model stack validation
- Partner Node integration (Gemini Omni, Seedance 2.5, MiniMax H3)

### 9. Cloud Provider Adapters
**Location**: `backend/cloud_providers/`

Each provider implements `ProviderAdapter` interface:
```python
class ProviderAdapter:
    async def generate_video(request) -> GenerationResult
    async def generate_image(request) -> GenerationResult
    async def generate_audio(request) -> GenerationResult
    def get_models() -> List[ModelInfo]
    def estimate_cost(request) -> float
    def validate_credentials() -> bool
```

Providers: fal.ai, HeyGen, Gemini, FreeLLMAPI, OpenAI, BFL, Recraft, Ideogram

### 10. Security Layer
**Location**: `backend/security.py`

- Credential encryption (AES-256-GCM)
- Secure storage (OS keyring + encrypted file fallback)
- Input validation and sanitization
- Upload validation (type, size, malware scan)
- Network access controls
- Audit logging

### 11. PWA & Offline Support
**Location**: `frontend/public/sw.js`, `frontend/src/offline/`

- Service Worker for app shell caching
- IndexedDB for offline project storage
- Background sync for pending generations
- Offline prompt drafting
- Reconnection handling with job recovery

## Data Flow

### Generation Request Flow
```
User Input (Frontend)
    │
    ▼
Validate & Enrich Request (Backend)
    │
    ▼
Adaptive Router Selects Execution Path
    │
    ├─► Android Native Bridge ──► llama.cpp/ONNX ──► Result
    │
    ├─► Browser Inference ──► WebGPU/WASM ──► Result
    │
    ├─► Localhost Service ──► Local Engine ──► Result
    │
    ├─► ComfyUI Engine ──► Workflow Execution ──► Result
    │
    └─► Cloud Provider ──► API Call ──► Result
    │
    ▼
Persist Job Record & Result
    │
    ▼
WebSocket Update to Frontend
    │
    ▼
Display Result / Add to History
```

### Model Discovery Flow
```
App Start / Settings Change
    │
    ▼
Scan Local Models (Android fs / Browser FS API / Localhost)
    │
    ▼
Fetch Cloud Model Catalogs (if credentials)
    │
    ▼
Build Compatibility Matrix
    │
    ▼
Update Unified Model Library
    │
    ▼
Sync to Frontend via WebSocket
```

## API Endpoints

### Health & Registry
- `GET /health` - System health with execution route status
- `GET /api/registry` - Tool/capability registry with availability

### Generation
- `POST /api/generate/video` - Start video generation
- `POST /api/generate/image` - Start image generation
- `POST /api/generate/audio` - Start audio generation (TTS, music)

### Job Management
- `GET /api/jobs/{type}/{id}` - Get job status
- `POST /api/jobs/{type}/{id}/cancel` - Cancel job
- `GET /api/jobs` - List jobs with filters

### Model Library
- `GET /api/models` - List all models (local + cloud)
- `GET /api/models/{id}` - Get model details
- `POST /api/models/scan` - Trigger local model scan
- `POST /api/models/validate` - Validate model file
- `DELETE /api/models/{id}` - Remove local model (with safeguards)

### ComfyUI
- `POST /api/comfyui/execute` - Execute workflow
- `GET /api/comfyui/workflows` - List available workflows
- `GET /api/comfyui/status` - ComfyUI server status
- `WS /api/comfyui/ws/{job_id}` - Real-time workflow progress

### Android Bridge
- `GET /api/android/status` - Android runtime connection status
- `POST /api/android/connect` - Initiate connection
- `WS /api/android/ws` - Android runtime communication

### Providers
- `GET /api/providers` - List configured providers
- `POST /api/providers/{id}/validate` - Validate credentials
- `GET /api/providers/{id}/models` - List provider models

### Settings
- `GET /api/settings` - Get settings
- `POST /api/settings` - Update settings
- `POST /api/settings/credentials` - Secure credential storage

### Diagnostics
- `GET /api/diagnostics` - Full system diagnostics
- `GET /api/diagnostics/device` - Device capabilities
- `GET /api/diagnostics/network` - Network connectivity

## WebSocket Events

### Job Progress
```json
{
  "type": "job_progress",
  "job_id": "uuid",
  "data": {
    "progress": 45,
    "stage": "Asset Generation",
    "detail": "Generating with seedance_2_0",
    "route": "cloud:fal"
  }
}
```

### Route Change
```json
{
  "type": "route_change",
  "job_id": "uuid",
  "data": {
    "from": "browser:webgpu",
    "to": "cloud:fal",
    "reason": "model_not_compatible"
  }
}
```

### Model Library Update
```json
{
  "type": "models_updated",
  "data": {
    "added": [...],
    "removed": [...],
    "updated": [...]
  }
}
```

## Configuration

### Environment Variables
```bash
# Server
HOST=0.0.0.0
PORT=8000
DEBUG=false

# Database
DATABASE_URL=sqlite:///./data/imde.db
REDIS_URL=redis://localhost:6379

# ComfyUI
COMFYUI_SERVER_URL=http://localhost:8188
COMFYUI_VIDEO_SERVER_URL=http://localhost:8188

# Android Bridge
ANDROID_BRIDGE_ENABLED=true
ANDROID_BRIDGE_PORT=8081

# Provider API Keys (encrypted in storage)
FAL_KEY=
HEYGEN_API_KEY=
GEMINI_API_KEY=
OPENAI_API_KEY=
BFL_API_KEY=
RECRAFT_API_KEY=
IDEOGRAM_API_KEY=
FREE_LLM_API_KEY=
FREE_LLM_API_BASE_URL=https://api.freellmapi.com/v1

# Security
ENCRYPTION_KEY=  # 32-byte base64, generated on first run
AUDIT_LOG_ENABLED=true
```

## Deployment

### Development
```bash
# Backend
cd videogen-app
source venv/bin/activate
pip install -r requirements.txt
python backend.py

# Frontend
cd videogen-app
npm install
npm run dev

# Android (separate)
cd android-companion
./gradlew assembleDebug
```

### Production (Docker)
```bash
docker-compose --profile production up -d --build
```

### Android App Distribution
- Internal testing via Play Console
- Direct APK for sideloading
- F-Droid compatible build

## Testing Strategy

### Unit Tests
- Backend: `pytest tests/unit/`
- Frontend: `npm run test:unit`
- Android: `./gradlew test`

### Integration Tests
- API: `pytest tests/integration/`
- E2E: `npm run test:e2e` (Playwright)
- Android: `./gradlew connectedAndroidTest`

### Performance Tests
- Load testing: `locust -f tests/load/`
- Memory profiling: Android Studio Profiler, Chrome DevTools
- Battery impact: Android Battery Historian

## Monitoring & Observability

### Metrics
- Job success/failure rates by route
- Generation latency percentiles
- Model load times
- Memory/CPU/GPU utilization
- Battery impact (Android)
- WebSocket connection health

### Logging
- Structured JSON logs (backend)
- Client-side error reporting (frontend)
- Android logcat integration
- Audit trail for security events

## Future Extensions

1. **Federated Learning**: On-device model fine-tuning
2. **Plugin System**: Third-party execution routes and providers
3. **Collaborative Workspaces**: Multi-user project sharing
4. **Advanced Compositions**: Multi-modal pipelines with branching
5. **Model Marketplace**: Community model sharing with verification