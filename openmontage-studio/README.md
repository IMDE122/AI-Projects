# IMDE AI Studio

Professional AI video, image, and audio generation studio with hybrid local/cloud execution. Built on the OpenMontage Studio foundation with Android-first local AI execution.

## Features

### 🎯 Hybrid Execution Architecture
- **Android Native**: llama.cpp/ONNX Runtime bridge for on-device inference
- **Browser WebGPU**: Hardware-accelerated inference in Chrome/Edge
- **Browser WebAssembly**: CPU fallback with SIMD/threads support
- **Localhost Services**: Ollama, LM Studio, ComfyUI integration
- **Cloud Providers**: fal.ai, HeyGen, Gemini, FreeLLMAPI, OpenAI, BFL, Recraft, Ideogram

### 🎨 Generation Capabilities
- **Video**: Text-to-video, image-to-video with multiple providers
- **Image**: Text-to-image with FLUX, SDXL, Recraft, Ideogram
- **Audio**: Text-to-speech, music generation
- **Pipelines**: Multi-stage structured video production (13 pipeline types)

### 📱 Android-First Design
- Native companion app with llama.cpp/ONNX Runtime
- Secure WebSocket/HTTP bridge to web app
- Local model discovery and management
- Offline-capable with background sync

### 🎨 Professional UI/UX
- Responsive design (mobile-first, desktop multi-panel)
- Deep navy/indigo theme with purple/blue accents
- Real-time progress via WebSocket
- PWA support with offline capabilities

### 🔧 Developer Experience
- TypeScript/React frontend with Vite
- FastAPI backend with WebSocket support
- Comprehensive test suite (unit, integration, E2E)
- Docker deployment ready

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker (optional)

### Installation

```bash
# Clone repository
git clone https://github.com/IMDE122/openmontage-studio.git
cd openmontage-studio

# Backend setup
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
python backend.py

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Access
- Frontend: http://localhost:3000 (dev) / http://localhost (prod)
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Documentation

- [Architecture Overview](ARCHITECTURE.md)
- [Setup Guide](SETUP_GUIDE.md)
- [API Documentation](http://localhost:8000/docs)

## Project Structure

```
openmontage-studio/
├── ARCHITECTURE.md           # System architecture
├── SETUP_GUIDE.md            # Installation guide
├── backend/                  # FastAPI backend
│   ├── adaptive_router.py    # Execution routing
│   ├── model_library.py      # Model management
│   ├── security.py           # Credentials & audit
│   ├── job_persistence.py    # Job storage
│   ├── comfyui_integration.py # ComfyUI workflows
│   └── routes/               # Execution route handlers
├── frontend/                 # React/TypeScript/Vite
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── pages/            # Page components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── inference/        # Browser inference engine
│   │   ├── utils/            # Performance & media utils
│   │   └── styles/           # Design system
│   └── public/               # PWA assets
├── android-companion/        # Android native app
│   ├── app/
│   │   ├── src/main/         # Kotlin + JNI
│   │   └── build.gradle.kts
│   └── build.gradle.kts
├── tests/                    # Test suites
│   ├── backend/              # Python tests
│   └── frontend/             # TypeScript tests
└── docker-compose.yml        # Production deployment
```

## Supported Providers

| Provider | Video | Image | Audio | Free Tier |
|----------|-------|-------|-------|-----------|
| fal.ai | ✅ | ✅ | ❌ | ❌ |
| HeyGen | ✅ | ❌ | ❌ | ❌ |
| Gemini | ✅ | ✅ | ❌ | ✅ |
| FreeLLMAPI | ❌ | ❌ | ✅ | ✅ |
| OpenAI | ❌ | ✅ | ✅ | ❌ |
| BFL | ❌ | ✅ | ❌ | ❌ |
| Recraft | ❌ | ✅ | ❌ | ❌ |
| Ideogram | ❌ | ✅ | ❌ | ❌ |
| Local (ComfyUI) | ✅ | ✅ | ❌ | ✅ |
| Local (Ollama) | ❌ | ❌ | ✅ | ✅ |

## Local Models

### GGUF (Android/llama.cpp)
- Llama 3.2 3B Instruct (Q4_K_M) - 2 GB
- Mistral 7B Instruct v0.3 (Q4_K_M) - 4 GB
- Phi-3.5 Mini Instruct (Q4_K_M) - 2 GB

### ONNX (Browser WebGPU)
- Stable Diffusion XL Base - 6.5 GB
- FLUX.1 Schnell - 12 GB
- ControlNet Canny SDXL - 3.5 GB

## Testing

```bash
# Backend tests
cd tests/backend
pytest -v

# Frontend tests
cd tests/frontend
npm install
npm test
```

## Deployment

### Docker (Production)
```bash
docker-compose --profile production up -d --build
```

### With ComfyUI
```bash
docker-compose --profile full up -d
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- [OpenMontage](https://github.com/IMDE122/OpenMontage) - Foundation
- [ComfyUI](https://github.com/comfyanonymous/ComfyUI) - Workflow engine
- [llama.cpp](https://github.com/ggerganov/llama.cpp) - Local inference
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) - Browser inference
- [Transformers.js](https://github.com/xenova/transformers.js) - Browser transformers
- [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) - Free LLM access

## Support

- [Issues](https://github.com/IMDE122/openmontage-studio/issues)
- [Discussions](https://github.com/IMDE122/openmontage-studio/discussions)
- [Wiki](https://github.com/IMDE122/openmontage-studio/wiki)