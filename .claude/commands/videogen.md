# /videogen - Video Generation Web App Builder

**Team**: VideoGen
**Agents**: app-builder, video-gen-ui-designer, openmontage-integrator
**Skills**: artifact-design, tailwind-design-system, remotion-best-practices, hyperframes, ai-video-gen, create-video, flux-best-practices, video_toolkit

## Usage
```
/videogen <task>
```

## Team Workflow
1. **UI Designer** - Designs the interface for video/image generation
2. **OpenMontage Integrator** - Connects to OpenMontage agents/skills/tools
3. **App Builder** - Implements the full web application
4. **Reviewer** - Reviews the implementation

## What This Team Builds

A complete web application for AI video and image generation that connects to OpenMontage's pipeline system, including:

- **Frontend** (`index.html`): Modern, responsive interface with:
  - Video generation (text-to-video, image-to-video)
  - Image generation (text-to-image)
  - Pipeline selection and execution
  - Generation history gallery
  - Real-time progress via WebSocket
  - Settings modal for API keys
  - Light/dark theme with OKLCH color tokens

- **Client Library** (`openmontage-client.ts`): TypeScript client with:
  - Full API interface for OpenMontage backend
  - Tool registry discovery
  - Pipeline execution with progress callbacks
  - WebSocket real-time updates
  - Type-safe request/response models
  - Error handling and retry logic

- **Backend** (`backend.py`): FastAPI server with:
  - REST API for all generation endpoints
  - WebSocket for real-time progress
  - OpenMontage tool registry integration
  - Pipeline execution engine
  - Mock providers for demo/testing
  - Health checks and capability discovery

## Key Features

- **Multi-provider support**: fal.ai (Seedance, Kling, VEO), HeyGen (Video Agent, Avatar, Sora), Gemini Omni, BFL FLUX, OpenAI, Recraft, Ideogram
- **Composition runtimes**: Remotion (React), HyperFrames (HTML/GSAP), FFmpeg
- **13 Pipeline types**: Animated Explainer, Cinematic, Avatar Spokesperson, Animation, Talking Head, Screen Demo, Clip Factory, Podcast Repurpose, Hybrid, Localization Dub, Documentary Montage, Character Animation
- **Real-time updates**: WebSocket-based progress with stage-by-stage details
- **Human-in-the-loop**: Approval gates for pipeline stages
- **Cost estimation**: Per-generation cost tracking
- **History persistence**: Local storage with download/regenerate

## Commands

```bash
# Start backend
cd videogen-app && python backend.py

# Start frontend dev server
cd videogen-app && npm run dev

# Build for production
cd videogen-app && npm run build
```

## Environment Variables

```bash
FAL_KEY=                    # fal.ai API key
HEYGEN_API_KEY=             # HeyGen API key
GEMINI_API_KEY=             # Gemini API key
OPENAI_API_KEY=             # OpenAI API key
```
