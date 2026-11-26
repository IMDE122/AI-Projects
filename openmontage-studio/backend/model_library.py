"""Unified Model Library for IMDE AI Studio.

Manages local and cloud models with metadata, compatibility, and discovery.
"""

from __future__ import annotations

import hashlib
import json
import logging
import os
import sqlite3
import time
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from pathlib import Path
from typing import Any, Optional

from .adaptive_router import DeviceCapabilities, ModelFormat, ModelRequirements

logger = logging.getLogger(__name__)


class ModelSource(str, Enum):
    """Source of the model."""
    LOCAL = "local"
    CLOUD = "cloud"
    BUILTIN = "builtin"


class ModelStatus(str, Enum):
    """Model availability status."""
    AVAILABLE = "available"
    DOWNLOADING = "downloading"
    MISSING = "missing"
    CORRUPTED = "corrupted"
    INCOMPATIBLE = "incompatible"
    VALIDATING = "validating"


class ModelTask(str, Enum):
    """Supported model tasks."""
    TEXT_GENERATION = "text_generation"
    TEXT_TO_IMAGE = "text_to_image"
    IMAGE_TO_IMAGE = "image_to_image"
    TEXT_TO_VIDEO = "text_to_video"
    IMAGE_TO_VIDEO = "image_to_video"
    TEXT_TO_AUDIO = "text_to_audio"
    SPEECH_TO_TEXT = "speech_to_text"
    MUSIC_GENERATION = "music_generation"
    EMBEDDING = "embedding"
    CLASSIFICATION = "classification"


@dataclass
class ModelMetadata:
    """Complete model metadata."""
    # Identity
    id: str
    name: str
    source: ModelSource
    provider: str = ""  # For cloud models: fal, heygen, gemini, etc.

    # Technical
    format: ModelFormat = ModelFormat.SAFETENSORS
    architecture: str = ""
    quantization: str = ""
    parameter_count: str = ""  # e.g., "7B", "14B", "1.5B"
    license: str = ""

    # Requirements
    min_vram_mb: int = 0
    min_ram_mb: int = 0
    min_storage_mb: int = 0
    required_gpu: bool = False
    supported_runtimes: list[str] = field(default_factory=list)

    # Capabilities
    tasks: list[ModelTask] = field(default_factory=list)
    max_resolution: str = ""
    max_duration_seconds: int = 0
    supported_aspect_ratios: list[str] = field(default_factory=list)

    # Location
    local_path: str = ""
    download_url: str = ""
    checksum: str = ""
    size_bytes: int = 0

    # Cloud-specific
    cloud_model_id: str = ""
    api_endpoint: str = ""
    cost_per_unit: float = 0.0
    cost_unit: str = ""  # "second", "image", "1k_tokens"

    # Status
    status: ModelStatus = ModelStatus.AVAILABLE
    last_validated: Optional[str] = None
    validation_error: str = ""

    # Metadata
    description: str = ""
    tags: list[str] = field(default_factory=list)
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())

    def to_dict(self) -> dict:
        """Convert to dictionary."""
        data = asdict(self)
        data["format"] = self.format.value
        data["source"] = self.source.value
        data["status"] = self.status.value
        data["tasks"] = [t.value for t in self.tasks]
        return data

    @classmethod
    def from_dict(cls, data: dict) -> "ModelMetadata":
        """Create from dictionary."""
        data = data.copy()
        data["format"] = ModelFormat(data.get("format", "safetensors"))
        data["source"] = ModelSource(data.get("source", "local"))
        data["status"] = ModelStatus(data.get("status", "available"))
        data["tasks"] = [ModelTask(t) for t in data.get("tasks", [])]
        return cls(**data)


class ModelLibrary:
    """Unified model library with persistence."""

    def __init__(self, db_path: str = "./data/models.db", models_dir: str = "./models"):
        self.db_path = Path(db_path)
        self.models_dir = Path(models_dir)
        self.models_dir.mkdir(parents=True, exist_ok=True)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)

        self._init_db()
        self._load_builtin_models()

    def _init_db(self):
        """Initialize SQLite database."""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS models (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    source TEXT NOT NULL,
                    provider TEXT DEFAULT '',
                    format TEXT NOT NULL,
                    architecture TEXT DEFAULT '',
                    quantization TEXT DEFAULT '',
                    parameter_count TEXT DEFAULT '',
                    license TEXT DEFAULT '',
                    min_vram_mb INTEGER DEFAULT 0,
                    min_ram_mb INTEGER DEFAULT 0,
                    min_storage_mb INTEGER DEFAULT 0,
                    required_gpu INTEGER DEFAULT 0,
                    supported_runtimes TEXT DEFAULT '[]',
                    tasks TEXT DEFAULT '[]',
                    max_resolution TEXT DEFAULT '',
                    max_duration_seconds INTEGER DEFAULT 0,
                    supported_aspect_ratios TEXT DEFAULT '[]',
                    local_path TEXT DEFAULT '',
                    download_url TEXT DEFAULT '',
                    checksum TEXT DEFAULT '',
                    size_bytes INTEGER DEFAULT 0,
                    cloud_model_id TEXT DEFAULT '',
                    api_endpoint TEXT DEFAULT '',
                    cost_per_unit REAL DEFAULT 0.0,
                    cost_unit TEXT DEFAULT '',
                    status TEXT DEFAULT 'available',
                    last_validated TEXT,
                    validation_error TEXT DEFAULT '',
                    description TEXT DEFAULT '',
                    tags TEXT DEFAULT '[]',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
            """)
            conn.execute("CREATE INDEX IF NOT EXISTS idx_source ON models(source)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_provider ON models(provider)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_format ON models(format)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_status ON models(status)")
            conn.commit()

    def _load_builtin_models(self):
        """Load built-in model definitions."""
        builtin_models = [
            # Local models (GGUF for llama.cpp)
            ModelMetadata(
                id="llama-3.2-3b-instruct-q4",
                name="Llama 3.2 3B Instruct (Q4_K_M)",
                source=ModelSource.LOCAL,
                format=ModelFormat.GGUF,
                architecture="llama",
                quantization="Q4_K_M",
                parameter_count="3B",
                license="Apache-2.0",
                min_vram_mb=2048,
                min_ram_mb=4096,
                min_storage_mb=2048,
                required_gpu=False,
                supported_runtimes=["llama.cpp", "ollama", "lm_studio"],
                tasks=[ModelTask.TEXT_GENERATION],
                description="Fast 3B parameter model for text generation",
                tags=["chat", "instruction", "fast"],
                local_path="models/llama-3.2-3b-instruct-q4_k_m.gguf",
                download_url="https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf",
            ),
            ModelMetadata(
                id="mistral-7b-instruct-v0.3-q4",
                name="Mistral 7B Instruct v0.3 (Q4_K_M)",
                source=ModelSource.LOCAL,
                format=ModelFormat.GGUF,
                architecture="mistral",
                quantization="Q4_K_M",
                parameter_count="7B",
                license="Apache-2.0",
                min_vram_mb=4096,
                min_ram_mb=8192,
                min_storage_mb=4096,
                required_gpu=False,
                supported_runtimes=["llama.cpp", "ollama", "lm_studio"],
                tasks=[ModelTask.TEXT_GENERATION],
                description="Strong 7B model for reasoning and coding",
                tags=["chat", "coding", "reasoning"],
                local_path="models/mistral-7b-instruct-v0.3-q4_k_m.gguf",
                download_url="https://huggingface.co/bartowski/Mistral-7B-Instruct-v0.3-GGUF/resolve/main/Mistral-7B-Instruct-v0.3-Q4_K_M.gguf",
            ),
            ModelMetadata(
                id="phi-3.5-mini-instruct-q4",
                name="Phi-3.5 Mini Instruct (Q4_K_M)",
                source=ModelSource.LOCAL,
                format=ModelFormat.GGUF,
                architecture="phi",
                quantization="Q4_K_M",
                parameter_count="3.8B",
                license="MIT",
                min_vram_mb=2048,
                min_ram_mb=4096,
                min_storage_mb=2048,
                required_gpu=False,
                supported_runtimes=["llama.cpp", "ollama", "lm_studio"],
                tasks=[ModelTask.TEXT_GENERATION],
                description="Microsoft's efficient 3.8B model",
                tags=["chat", "efficient", "multilingual"],
                local_path="models/phi-3.5-mini-instruct-q4_k_m.gguf",
                download_url="https://huggingface.co/bartowski/Phi-3.5-mini-instruct-GGUF/resolve/main/Phi-3.5-mini-instruct-Q4_K_M.gguf",
            ),
            # Local video models (ONNX for WebGPU/WASM)
            ModelMetadata(
                id="stable-diffusion-xl-onnx",
                name="Stable Diffusion XL (ONNX)",
                source=ModelSource.LOCAL,
                format=ModelFormat.ONNX,
                architecture="stable-diffusion",
                parameter_count="2.6B",
                license="OpenRAIL-M",
                min_vram_mb=4096,
                min_ram_mb=8192,
                min_storage_mb=6000,
                required_gpu=True,
                supported_runtimes=["onnxruntime-web", "transformers.js"],
                tasks=[ModelTask.TEXT_TO_IMAGE, ModelTask.IMAGE_TO_IMAGE],
                max_resolution="1024x1024",
                supported_aspect_ratios=["1:1", "16:9", "9:16", "4:3", "3:4"],
                description="SDXL optimized for browser inference",
                tags=["image", "browser", "webgpu"],
                local_path="models/sdxl-onnx",
                download_url="https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/tree/main/onnx",
            ),
            # Cloud models - fal.ai
            ModelMetadata(
                id="fal-seedance-2-0",
                name="Seedance 2.0 (fal.ai)",
                source=ModelSource.CLOUD,
                provider="fal",
                format=ModelFormat.SAFETENSORS,
                architecture="seedance",
                parameter_count="unknown",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_VIDEO, ModelTask.IMAGE_TO_VIDEO],
                max_duration_seconds=10,
                supported_aspect_ratios=["16:9", "9:16", "1:1", "4:3", "21:9"],
                cloud_model_id="seedance/v1/pro",
                api_endpoint="https://fal.run/fal-ai/seedance/v1/pro",
                cost_per_unit=0.75,
                cost_unit="generation",
                description="High-quality video generation from ByteDance",
                tags=["video", "premium", "byteDance"],
            ),
            ModelMetadata(
                id="fal-flux-1-1-pro",
                name="FLUX 1.1 Pro (fal.ai)",
                source=ModelSource.CLOUD,
                provider="fal",
                format=ModelFormat.SAFETENSORS,
                architecture="flux",
                parameter_count="12B",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_IMAGE],
                max_resolution="1920x1080",
                supported_aspect_ratios=["1:1", "16:9", "9:16", "4:3", "3:2", "21:9"],
                cloud_model_id="flux-pro/v1.1",
                api_endpoint="https://fal.run/fal-ai/flux-pro/v1.1",
                cost_per_unit=0.055,
                cost_unit="image",
                description="State-of-the-art FLUX image generation",
                tags=["image", "flux", "premium"],
            ),
            # Cloud models - HeyGen
            ModelMetadata(
                id="heygen-video-agent",
                name="HeyGen Video Agent",
                source=ModelSource.CLOUD,
                provider="heygen",
                format=ModelFormat.SAFETENSORS,
                architecture="heygen",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_VIDEO],
                max_duration_seconds=300,
                supported_aspect_ratios=["16:9", "9:16", "1:1"],
                cloud_model_id="heygen-video-agent",
                api_endpoint="https://api.heygen.com/v2/video/generate",
                cost_per_unit=0.50,
                cost_unit="minute",
                description="Avatar and presenter video generation",
                tags=["video", "avatar", "presenter", "lip-sync"],
            ),
            # Cloud models - Gemini
            ModelMetadata(
                id="gemini-veo-3-1",
                name="Veo 3.1 (Gemini)",
                source=ModelSource.CLOUD,
                provider="gemini",
                format=ModelFormat.SAFETENSORS,
                architecture="veo",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_VIDEO],
                max_duration_seconds=8,
                supported_aspect_ratios=["16:9", "9:16"],
                cloud_model_id="veo-3.1",
                api_endpoint="https://generativelanguage.googleapis.com/v1beta/models/veo-3.1:predictLongRunning",
                cost_per_unit=0.15,
                cost_unit="second",
                description="Google's Veo 3.1 video generation",
                tags=["video", "google", "veo"],
            ),
            ModelMetadata(
                id="gemini-imagen-3",
                name="Imagen 3 (Gemini)",
                source=ModelSource.CLOUD,
                provider="gemini",
                format=ModelFormat.SAFETENSORS,
                architecture="imagen",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_IMAGE],
                max_resolution="2048x2048",
                supported_aspect_ratios=["1:1", "16:9", "9:16", "4:3", "3:4"],
                cloud_model_id="imagen-3.0-generate-002",
                api_endpoint="https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict",
                cost_per_unit=0.04,
                cost_unit="image",
                description="Google's Imagen 3 high-quality image generation",
                tags=["image", "google", "imagen"],
            ),
            # Cloud models - BFL
            ModelMetadata(
                id="bfl-flux-1-1-pro",
                name="FLUX 1.1 Pro (BFL)",
                source=ModelSource.CLOUD,
                provider="bfl",
                format=ModelFormat.SAFETENSORS,
                architecture="flux",
                parameter_count="12B",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_IMAGE],
                max_resolution="1920x1080",
                supported_aspect_ratios=["1:1", "16:9", "9:16", "4:3", "3:2", "21:9"],
                cloud_model_id="flux-pro-1.1",
                api_endpoint="https://api.bfl.ml/v1/flux-pro-1.1",
                cost_per_unit=0.055,
                cost_unit="image",
                description="BFL's official FLUX 1.1 Pro API",
                tags=["image", "flux", "bfl", "official"],
            ),
            # Cloud models - Recraft
            ModelMetadata(
                id="recraft-v3",
                name="Recraft V3",
                source=ModelSource.CLOUD,
                provider="recraft",
                format=ModelFormat.SAFETENSORS,
                architecture="recraft",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_IMAGE],
                max_resolution="2048x2048",
                supported_aspect_ratios=["1:1", "16:9", "9:16", "4:3", "3:2", "21:9"],
                cloud_model_id="recraft-v3",
                api_endpoint="https://external.api.recraft.ai/v1/images/generations",
                cost_per_unit=0.04,
                cost_unit="image",
                description="Vector and raster image generation",
                tags=["image", "vector", "design", "brand"],
            ),
            # Cloud models - Ideogram
            ModelMetadata(
                id="ideogram-v2",
                name="Ideogram V2",
                source=ModelSource.CLOUD,
                provider="ideogram",
                format=ModelFormat.SAFETENSORS,
                architecture="ideogram",
                license="proprietary",
                tasks=[ModelTask.TEXT_TO_IMAGE],
                max_resolution="2048x2048",
                supported_aspect_ratios=["1:1", "16:9", "9:16", "4:3", "3:4", "21:9"],
                cloud_model_id="ideogram_v2",
                api_endpoint="https://api.ideogram.ai/v1/ideogram-v2/generate",
                cost_per_unit=0.08,
                cost_unit="image",
                description="Excellent text rendering in images",
                tags=["image", "text", "typography", "design"],
            ),
            # Cloud models - FreeLLMAPI
            ModelMetadata(
                id="freellmapi-claude-3.5-sonnet",
                name="Claude 3.5 Sonnet (FreeLLMAPI)",
                source=ModelSource.CLOUD,
                provider="freellmapi",
                format=ModelFormat.SAFETENSORS,
                architecture="claude",
                license="proprietary",
                tasks=[ModelTask.TEXT_GENERATION],
                cloud_model_id="claude-3.5-sonnet",
                api_endpoint="https://api.freellmapi.com/v1/chat/completions",
                cost_per_unit=0.0,
                cost_unit="free",
                description="Anthropic's Claude 3.5 Sonnet via FreeLLMAPI",
                tags=["text", "claude", "anthropic", "free"],
            ),
            ModelMetadata(
                id="freellmapi-gpt-4o",
                name="GPT-4o (FreeLLMAPI)",
                source=ModelSource.CLOUD,
                provider="freellmapi",
                format=ModelFormat.SAFETENSORS,
                architecture="gpt",
                license="proprietary",
                tasks=[ModelTask.TEXT_GENERATION],
                cloud_model_id="gpt-4o",
                api_endpoint="https://api.freellmapi.com/v1/chat/completions",
                cost_per_unit=0.0,
                cost_unit="free",
                description="OpenAI's GPT-4o via FreeLLMAPI",
                tags=["text", "gpt", "openai", "free"],
            ),
        ]

        for model in builtin_models:
            self.add_model(model)

    def add_model(self, model: ModelMetadata) -> bool:
        """Add or update a model."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                data = model.to_dict()
                data["supported_runtimes"] = json.dumps(data["supported_runtimes"])
                data["tasks"] = json.dumps(data["tasks"])
                data["supported_aspect_ratios"] = json.dumps(data["supported_aspect_ratios"])
                data["required_gpu"] = 1 if data["required_gpu"] else 0

                columns = ", ".join(data.keys())
                placeholders = ", ".join(["?" for _ in data])
                updates = ", ".join([f"{k}=excluded.{k}" for k in data.keys() if k != "id"])

                conn.execute(f"""
                    INSERT INTO models ({columns}) VALUES ({placeholders})
                    ON CONFLICT(id) DO UPDATE SET {updates}
                """, tuple(data.values()))
                conn.commit()
            return True
        except Exception as e:
            logger.error(f"Failed to add model {model.id}: {e}")
            return False

    def get_model(self, model_id: str) -> Optional[ModelMetadata]:
        """Get a model by ID."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.row_factory = sqlite3.Row
                cursor = conn.execute("SELECT * FROM models WHERE id = ?", (model_id,))
                row = cursor.fetchone()
                if row:
                    return self._row_to_model(row)
        except Exception as e:
            logger.error(f"Failed to get model {model_id}: {e}")
        return None

    def list_models(
        self,
        source: Optional[ModelSource] = None,
        provider: Optional[str] = None,
        format: Optional[ModelFormat] = None,
        task: Optional[ModelTask] = None,
        status: Optional[ModelStatus] = None,
    ) -> list[ModelMetadata]:
        """List models with optional filters."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.row_factory = sqlite3.Row

                query = "SELECT * FROM models WHERE 1=1"
                params = []

                if source:
                    query += " AND source = ?"
                    params.append(source.value)
                if provider:
                    query += " AND provider = ?"
                    params.append(provider)
                if format:
                    query += " AND format = ?"
                    params.append(format.value)
                if status:
                    query += " AND status = ?"
                    params.append(status.value)

                query += " ORDER BY source, provider, name"

                cursor = conn.execute(query, params)
                models = [self._row_to_model(row) for row in cursor.fetchall()]

                if task:
                    models = [m for m in models if task in m.tasks]

                return models
        except Exception as e:
            logger.error(f"Failed to list models: {e}")
            return []

    def _row_to_model(self, row: sqlite3.Row) -> ModelMetadata:
        """Convert database row to ModelMetadata."""
        data = dict(row)
        data["supported_runtimes"] = json.loads(data["supported_runtimes"])
        data["tasks"] = json.loads(data["tasks"])
        data["supported_aspect_ratios"] = json.loads(data["supported_aspect_ratios"])
        data["required_gpu"] = bool(data["required_gpu"])
        return ModelMetadata.from_dict(data)

    def update_model(self, model: ModelMetadata) -> bool:
        """Update an existing model."""
        model.updated_at = datetime.utcnow().isoformat()
        return self.add_model(model)

    def delete_model(self, model_id: str, remove_file: bool = False) -> bool:
        """Delete a model (with safeguards)."""
        model = self.get_model(model_id)
        if not model:
            return False

        # Safeguard: don't delete built-in models
        if model.source == ModelSource.BUILTIN:
            logger.warning(f"Cannot delete built-in model: {model_id}")
            return False

        # Safeguard: don't delete if file exists and remove_file is False
        if model.local_path and Path(model.local_path).exists() and not remove_file:
            logger.warning(f"Model file exists, use remove_file=True to delete: {model.local_path}")
            return False

        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.execute("DELETE FROM models WHERE id = ?", (model_id,))
                conn.commit()

            if remove_file and model.local_path:
                Path(model.local_path).unlink(missing_ok=True)

            return True
        except Exception as e:
            logger.error(f"Failed to delete model {model_id}: {e}")
            return False

    async def scan_local_models(self, search_paths: list[str] = None) -> list[ModelMetadata]:
        """Scan local directories for model files."""
        if search_paths is None:
            search_paths = [
                str(self.models_dir),
                "/storage/emulated/0/Models",
                "/data/local/tmp/models",
                os.path.expanduser("~/Models"),
                os.path.expanduser("~/.cache/huggingface/hub"),
            ]

        discovered = []
        for search_path in search_paths:
            path = Path(search_path)
            if not path.exists():
                continue

            for model_file in path.rglob("*.gguf"):
                try:
                    model = await self._analyze_gguf_model(model_file)
                    if model:
                        discovered.append(model)
                except Exception as e:
                    logger.debug(f"Failed to analyze {model_file}: {e}")

            for model_file in path.rglob("*.safetensors"):
                try:
                    model = await self._analyze_safetensors_model(model_file)
                    if model:
                        discovered.append(model)
                except Exception as e:
                    logger.debug(f"Failed to analyze {model_file}: {e}")

            for model_dir in path.iterdir():
                if model_dir.is_dir() and (model_dir / "config.json").exists():
                    try:
                        model = await self._analyze_transformers_model(model_dir)
                        if model:
                            discovered.append(model)
                    except Exception as e:
                        logger.debug(f"Failed to analyze {model_dir}: {e}")

        return discovered

    async def _analyze_gguf_model(self, file_path: Path) -> Optional[ModelMetadata]:
        """Analyze a GGUF model file."""
        try:
            # Try to read GGUF metadata
            import struct

            with open(file_path, "rb") as f:
                # Check magic
                magic = f.read(4)
                if magic != b"GGUF":
                    return None

                # Read version
                version = struct.unpack("<I", f.read(4))[0]

                # Read tensor count and metadata count
                tensor_count = struct.unpack("<Q", f.read(8))[0]
                metadata_count = struct.unpack("<Q", f.read(8))[0]

                # Read metadata
                metadata = {}
                for _ in range(metadata_count):
                    key_len = struct.unpack("<Q", f.read(8))[0]
                    key = f.read(key_len).decode("utf-8")
                    value_type = struct.unpack("<I", f.read(4))[0]

                    if value_type == 8:  # string
                        val_len = struct.unpack("<Q", f.read(8))[0]
                        value = f.read(val_len).decode("utf-8")
                    elif value_type == 7:  # array of strings
                        arr_len = struct.unpack("<Q", f.read(8))[0]
                        value = []
                        for _ in range(arr_len):
                            val_len = struct.unpack("<Q", f.read(8))[0]
                            value.append(f.read(val_len).decode("utf-8"))
                    else:
                        # Skip other types
                        continue

                    metadata[key] = value

            # Extract useful metadata
            name = metadata.get("general.name", file_path.stem)
            architecture = metadata.get("general.architecture", "unknown")
            quantization = metadata.get("general.quantization_version", "unknown")
            param_count = metadata.get("general.parameter_count", "unknown")

            # Calculate size
            size = file_path.stat().st_size

            # Generate ID
            model_id = f"local-{architecture}-{quantization}-{hashlib.md5(str(file_path).encode()).hexdigest()[:8]}"

            return ModelMetadata(
                id=model_id,
                name=name,
                source=ModelSource.LOCAL,
                format=ModelFormat.GGUF,
                architecture=architecture,
                quantization=quantization,
                parameter_count=str(param_count),
                min_vram_mb=self._estimate_vram(size),
                min_ram_mb=self._estimate_ram(size),
                min_storage_mb=size // (1024 * 1024) + 100,
                required_gpu=False,
                supported_runtimes=["llama.cpp", "ollama", "lm_studio"],
                tasks=[ModelTask.TEXT_GENERATION],
                local_path=str(file_path),
                size_bytes=size,
                checksum=self._compute_checksum(file_path),
                description=f"Discovered local GGUF model: {name}",
                tags=["discovered", "local", "gguf"],
            )
        except Exception as e:
            logger.debug(f"GGUF analysis failed for {file_path}: {e}")
            return None

    async def _analyze_safetensors_model(self, file_path: Path) -> Optional[ModelMetadata]:
        """Analyze a SafeTensors model file."""
        try:
            # Quick check - just use filename for now
            size = file_path.stat().st_size
            name = file_path.stem

            model_id = f"local-safetensors-{hashlib.md5(str(file_path).encode()).hexdigest()[:8]}"

            return ModelMetadata(
                id=model_id,
                name=name,
                source=ModelSource.LOCAL,
                format=ModelFormat.SAFETENSORS,
                architecture="unknown",
                min_vram_mb=self._estimate_vram(size),
                min_ram_mb=self._estimate_ram(size),
                min_storage_mb=size // (1024 * 1024) + 100,
                required_gpu=True,
                supported_runtimes=["comfyui", "diffusers"],
                tasks=[ModelTask.TEXT_TO_IMAGE, ModelTask.TEXT_TO_VIDEO],
                local_path=str(file_path),
                size_bytes=size,
                checksum=self._compute_checksum(file_path),
                description=f"Discovered local SafeTensors model: {name}",
                tags=["discovered", "local", "safetensors"],
            )
        except Exception as e:
            logger.debug(f"SafeTensors analysis failed for {file_path}: {e}")
            return None

    async def _analyze_transformers_model(self, model_dir: Path) -> Optional[ModelMetadata]:
        """Analyze a Transformers model directory."""
        try:
            config_path = model_dir / "config.json"
            with open(config_path) as f:
                config = json.load(f)

            arch = config.get("architectures", ["unknown"])[0].lower()
            name = config.get("_name_or_path", model_dir.name)

            # Calculate total size
            total_size = sum(f.stat().st_size for f in model_dir.rglob("*") if f.is_file())

            model_id = f"local-transformers-{hashlib.md5(str(model_dir).encode()).hexdigest()[:8]}"

            return ModelMetadata(
                id=model_id,
                name=name,
                source=ModelSource.LOCAL,
                format=ModelFormat.SAFETENSORS,
                architecture=arch,
                min_vram_mb=self._estimate_vram(total_size),
                min_ram_mb=self._estimate_ram(total_size),
                min_storage_mb=total_size // (1024 * 1024) + 500,
                required_gpu=True,
                supported_runtimes=["transformers", "comfyui"],
                tasks=[ModelTask.TEXT_TO_IMAGE, ModelTask.TEXT_TO_VIDEO, ModelTask.TEXT_GENERATION],
                local_path=str(model_dir),
                size_bytes=total_size,
                description=f"Discovered local Transformers model: {name}",
                tags=["discovered", "local", "transformers"],
            )
        except Exception as e:
            logger.debug(f"Transformers analysis failed for {model_dir}: {e}")
            return None

    def _estimate_vram(self, size_bytes: int) -> int:
        """Estimate VRAM requirement from model size."""
        size_gb = size_bytes / (1024 ** 3)
        # Rough estimate: model size * 1.5 for inference overhead
        return int(size_gb * 1.5 * 1024)

    def _estimate_ram(self, size_bytes: int) -> int:
        """Estimate RAM requirement from model size."""
        size_gb = size_bytes / (1024 ** 3)
        return int(size_gb * 2.5 * 1024)

    def _compute_checksum(self, file_path: Path) -> str:
        """Compute SHA256 checksum."""
        sha256 = hashlib.sha256()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(8192), b""):
                sha256.update(chunk)
        return sha256.hexdigest()

    async def validate_model(self, model_id: str) -> tuple[bool, str]:
        """Validate a model file."""
        model = self.get_model(model_id)
        if not model:
            return False, "Model not found"

        if model.source == ModelSource.CLOUD:
            # Cloud models validated by API key
            return True, "Cloud model (validated by API credentials)"

        if not model.local_path:
            model.status = ModelStatus.MISSING
            self.update_model(model)
            return False, "No local path specified"

        path = Path(model.local_path)
        if not path.exists():
            model.status = ModelStatus.MISSING
            self.update_model(model)
            return False, f"Model file not found: {model.local_path}"

        # Check checksum if available
        if model.checksum:
            current_checksum = self._compute_checksum(path)
            if current_checksum != model.checksum:
                model.status = ModelStatus.CORRUPTED
                model.validation_error = "Checksum mismatch"
                self.update_model(model)
                return False, "Checksum mismatch - file may be corrupted"

        # Check file size
        if model.size_bytes > 0:
            actual_size = path.stat().st_size
            if actual_size != model.size_bytes:
                model.status = ModelStatus.CORRUPTED
                model.validation_error = f"Size mismatch: expected {model.size_bytes}, got {actual_size}"
                self.update_model(model)
                return False, "File size mismatch"

        # Try to load based on format
        try:
            if model.format == ModelFormat.GGUF:
                await self._validate_gguf(path)
            elif model.format == ModelFormat.SAFETENSORS:
                await self._validate_safetensors(path)
            elif model.format == ModelFormat.ONNX:
                await self._validate_onnx(path)
        except Exception as e:
            model.status = ModelStatus.CORRUPTED
            model.validation_error = str(e)
            self.update_model(model)
            return False, f"Validation failed: {e}"

        model.status = ModelStatus.AVAILABLE
        model.last_validated = datetime.utcnow().isoformat()
        model.validation_error = ""
        self.update_model(model)
        return True, "Model validated successfully"

    async def _validate_gguf(self, path: Path):
        """Validate GGUF file."""
        with open(path, "rb") as f:
            magic = f.read(4)
            if magic != b"GGUF":
                raise ValueError("Not a valid GGUF file")

    async def _validate_safetensors(self, path: Path):
        """Validate SafeTensors file."""
        # Check header
        with open(path, "rb") as f:
            header_size = int.from_bytes(f.read(8), "little")
            header = f.read(header_size)
            import json
            json.loads(header)

    async def _validate_onnx(self, path: Path):
        """Validate ONNX file."""
        import onnx
        onnx.load(path)

    def get_compatibility(self, model_id: str, device: DeviceCapabilities) -> dict:
        """Get compatibility info for a model on a device."""
        model = self.get_model(model_id)
        if not model:
            return {"compatible": False, "reason": "Model not found"}

        issues = []
        warnings = []

        # Check VRAM
        if model.required_gpu and device.gpu_vram_mb < model.min_vram_mb:
            issues.append(f"Insufficient VRAM: need {model.min_vram_mb}MB, have {device.gpu_vram_mb}MB")

        # Check RAM
        if device.available_memory_mb < model.min_ram_mb:
            issues.append(f"Insufficient RAM: need {model.min_ram_mb}MB, have {device.available_memory_mb}MB")

        # Check storage
        if device.storage_free_gb * 1024 < model.min_storage_mb:
            issues.append(f"Insufficient storage: need {model.min_storage_mb}MB, have {device.storage_free_gb * 1024:.0f}MB")

        # Check runtime support
        runtime_support = []
        if "llama.cpp" in model.supported_runtimes and device.category.value.startswith("android"):
            runtime_support.append("llama.cpp (Android)")
        if "onnxruntime-web" in model.supported_runtimes and device.webgpu_supported:
            runtime_support.append("ONNX Runtime Web (WebGPU)")
        if "transformers.js" in model.supported_runtimes and device.webgpu_supported:
            runtime_support.append("Transformers.js (WebGPU)")
        if "comfyui" in model.supported_runtimes:
            runtime_support.append("ComfyUI (requires server)")

        if not runtime_support and model.source == ModelSource.LOCAL:
            warnings.append("No compatible runtime detected for local execution")

        return {
            "compatible": len(issues) == 0,
            "issues": issues,
            "warnings": warnings,
            "supported_runtimes": runtime_support,
            "estimated_performance": self._estimate_performance(model, device),
        }

    def _estimate_performance(self, model: ModelMetadata, device: DeviceCapabilities) -> str:
        """Estimate relative performance."""
        if model.source == ModelSource.CLOUD:
            return "cloud (network dependent)"

        if device.webgpu_supported and "onnxruntime-web" in model.supported_runtimes:
            return "fast (WebGPU)"

        if device.category.value.startswith("android") and "llama.cpp" in model.supported_runtimes:
            return "native (llama.cpp)"

        if "comfyui" in model.supported_runtimes:
            return "depends on ComfyUI server GPU"

        return "unknown"

    def search(self, query: str, limit: int = 20) -> list[ModelMetadata]:
        """Search models by name, description, or tags."""
        query_lower = query.lower()
        all_models = self.list_models()

        scored = []
        for model in all_models:
            score = 0
            if query_lower in model.name.lower():
                score += 10
            if query_lower in model.description.lower():
                score += 5
            if query_lower in model.architecture.lower():
                score += 3
            for tag in model.tags:
                if query_lower in tag.lower():
                    score += 2
            if score > 0:
                scored.append((score, model))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [m for _, m in scored[:limit]]

    def get_stats(self) -> dict:
        """Get library statistics."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.execute("""
                    SELECT source, COUNT(*) as count
                    FROM models
                    GROUP BY source
                """)
                by_source = {row[0]: row[1] for row in cursor.fetchall()}

                cursor = conn.execute("""
                    SELECT provider, COUNT(*) as count
                    FROM models
                    WHERE source = 'cloud'
                    GROUP BY provider
                """)
                by_provider = {row[0]: row[1] for row in cursor.fetchall()}

                cursor = conn.execute("""
                    SELECT format, COUNT(*) as count
                    FROM models
                    GROUP BY format
                """)
                by_format = {row[0]: row[1] for row in cursor.fetchall()}

                cursor = conn.execute("SELECT COUNT(*) FROM models WHERE status = 'available'")
                available = cursor.fetchone()[0]

                cursor = conn.execute("SELECT SUM(size_bytes) FROM models WHERE source = 'local'")
                local_size = cursor.fetchone()[0] or 0

            return {
                "total_models": sum(by_source.values()),
                "by_source": by_source,
                "by_provider": by_provider,
                "by_format": by_format,
                "available": available,
                "local_storage_mb": local_size / (1024 * 1024),
            }
        except Exception as e:
            logger.error(f"Failed to get stats: {e}")
            return {}