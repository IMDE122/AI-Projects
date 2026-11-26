"""Adaptive Execution Router for IMDE AI Studio.

Routes generation requests to the best available execution path based on
device capabilities, model compatibility, resource availability, and credentials.
"""

from __future__ import annotations

import asyncio
import json
import logging
import platform
import shutil
import subprocess
import sys
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Any, Optional

import psutil

logger = logging.getLogger(__name__)


class ExecutionRoute(str, Enum):
    """Available execution routes in priority order."""
    ANDROID_NATIVE = "android:native"          # llama.cpp/ONNX on Android
    BROWSER_WEBGPU = "browser:webgpu"          # WebGPU inference
    BROWSER_WASM = "browser:wasm"              # WebAssembly fallback
    LOCALHOST_SERVICE = "localhost:service"     # Local ComfyUI/Ollama/LM Studio
    CONNECTED_COMFYUI = "comfyui:connected"     # Remote/local ComfyUI
    CLOUD_FAL = "cloud:fal"                     # fal.ai providers
    CLOUD_HEYGEN = "cloud:heygen"               # HeyGen
    CLOUD_GEMINI = "cloud:gemini"               # Gemini
    CLOUD_FREE_LLM = "cloud:freellmapi"         # FreeLLMAPI
    CLOUD_OPENAI = "cloud:openai"               # OpenAI
    CLOUD_BFL = "cloud:bfl"                     # BFL FLUX
    CLOUD_RECRAFT = "cloud:recraft"             # Recraft
    CLOUD_IDEOGRAM = "cloud:ideogram"           # Ideogram


class DeviceCategory(str, Enum):
    """Device categories for routing."""
    ANDROID_PHONE = "android_phone"
    ANDROID_TABLET = "android_tablet"
    IOS = "ios"
    DESKTOP_LINUX = "desktop_linux"
    DESKTOP_MACOS = "desktop_macos"
    DESKTOP_WINDOWS = "desktop_windows"
    UNKNOWN = "unknown"


class ModelFormat(str, Enum):
    """Supported model formats."""
    GGUF = "gguf"
    ONNX = "onnx"
    SAFETENSORS = "safetensors"
    PYTORCH = "pytorch"
    COMFYUI_WORKFLOW = "comfyui_workflow"
    TENSORRT = "tensorrt"
    COREML = "coreml"


@dataclass
class DeviceCapabilities:
    """Detected device capabilities."""
    category: DeviceCategory = DeviceCategory.UNKNOWN
    os: str = ""
    os_version: str = ""
    architecture: str = ""
    total_memory_mb: int = 0
    available_memory_mb: int = 0
    gpu_vram_mb: int = 0
    gpu_name: str = ""
    webgpu_supported: bool = False
    webgpu_adapter: str = ""
    wasm_simd: bool = False
    wasm_threads: bool = False
    cpu_cores: int = 0
    cpu_features: list[str] = field(default_factory=list)
    storage_free_gb: float = 0.0
    battery_level: Optional[float] = None
    is_charging: bool = False
    network_online: bool = True
    network_type: str = "unknown"  # wifi, cellular, ethernet
    android_api_level: Optional[int] = None
    has_termux: bool = False
    has_root: bool = False


@dataclass
class ModelRequirements:
    """Requirements for a specific model."""
    format: ModelFormat
    min_vram_mb: int = 0
    min_ram_mb: int = 0
    min_storage_mb: int = 0
    required_gpu: bool = False
    supported_runtimes: list[str] = field(default_factory=list)
    quantizations: list[str] = field(default_factory=list)
    architectures: list[str] = field(default_factory=list)


@dataclass
class RouteCandidate:
    """A candidate execution route with scoring."""
    route: ExecutionRoute
    score: float
    compatible: bool
    reason: str = ""
    estimated_latency_ms: int = 0
    estimated_cost_usd: float = 0.0
    requires_network: bool = False
    model_format: Optional[ModelFormat] = None


@dataclass
class RoutingContext:
    """Context for routing decisions."""
    model_id: str
    model_format: ModelFormat
    model_requirements: ModelRequirements
    task_type: str  # video, image, audio, text
    user_preferences: dict = field(default_factory=dict)
    device: Optional[DeviceCapabilities] = None
    available_providers: dict[str, bool] = field(default_factory=dict)
    local_services: dict[str, bool] = field(default_factory=dict)
    android_connected: bool = False
    browser_capabilities: dict = field(default_factory=dict)


class AdaptiveRouter:
    """Adaptive execution router for hybrid local/cloud AI."""

    def __init__(self, config: Optional[dict] = None):
        self.config = config or {}
        self.device_cache: Optional[DeviceCapabilities] = None
        self.route_handlers: dict[ExecutionRoute, "RouteHandler"] = {}
        self._register_default_handlers()

    def _register_default_handlers(self):
        """Register default route handlers."""
        from .routes.android_native import AndroidNativeHandler
        from .routes.browser_webgpu import BrowserWebGPUHandler
        from .routes.browser_wasm import BrowserWASMHandler
        from .routes.localhost_service import LocalhostServiceHandler
        from .routes.connected_comfyui import ConnectedComfyUIHandler
        from .routes.cloud_fal import CloudFALHandler
        from .routes.cloud_heygen import CloudHeyGenHandler
        from .routes.cloud_gemini import CloudGeminiHandler
        from .routes.cloud_freellmapi import CloudFreeLLMAPIHandler
        from .routes.cloud_openai import CloudOpenAIHandler
        from .routes.cloud_bfl import CloudBFLHandler
        from .routes.cloud_recraft import CloudRecraftHandler
        from .routes.cloud_ideogram import CloudIdeogramHandler

        self.route_handlers = {
            ExecutionRoute.ANDROID_NATIVE: AndroidNativeHandler(self.config),
            ExecutionRoute.BROWSER_WEBGPU: BrowserWebGPUHandler(self.config),
            ExecutionRoute.BROWSER_WASM: BrowserWASMHandler(self.config),
            ExecutionRoute.LOCALHOST_SERVICE: LocalhostServiceHandler(self.config),
            ExecutionRoute.CONNECTED_COMFYUI: ConnectedComfyUIHandler(self.config),
            ExecutionRoute.CLOUD_FAL: CloudFALHandler(self.config),
            ExecutionRoute.CLOUD_HEYGEN: CloudHeyGenHandler(self.config),
            ExecutionRoute.CLOUD_GEMINI: CloudGeminiHandler(self.config),
            ExecutionRoute.CLOUD_FREE_LLM: CloudFreeLLMAPIHandler(self.config),
            ExecutionRoute.CLOUD_OPENAI: CloudOpenAIHandler(self.config),
            ExecutionRoute.CLOUD_BFL: CloudBFLHandler(self.config),
            ExecutionRoute.CLOUD_RECRAFT: CloudRecraftHandler(self.config),
            ExecutionRoute.CLOUD_IDEOGRAM: CloudIdeogramHandler(self.config),
        }

    async def detect_device(self) -> DeviceCapabilities:
        """Detect device capabilities."""
        if self.device_cache:
            return self.device_cache

        caps = DeviceCapabilities()

        # Basic OS detection
        caps.os = platform.system().lower()
        caps.os_version = platform.release()
        caps.architecture = platform.machine().lower()
        caps.cpu_cores = psutil.cpu_count(logical=True) or 1

        # Memory
        mem = psutil.virtual_memory()
        caps.total_memory_mb = mem.total // (1024 * 1024)
        caps.available_memory_mb = mem.available // (1024 * 1024)

        # Storage
        disk = shutil.disk_usage("/")
        caps.storage_free_gb = disk.free / (1024 ** 3)

        # Battery (Linux/Android)
        try:
            battery = psutil.sensors_battery()
            if battery:
                caps.battery_level = battery.percent
                caps.is_charging = battery.power_plugged
        except Exception:
            pass

        # Device category detection
        caps.category = self._detect_device_category(caps)

        # GPU detection
        await self._detect_gpu(caps)

        # Android-specific
        if caps.category in (DeviceCategory.ANDROID_PHONE, DeviceCategory.ANDROID_TABLET):
            await self._detect_android_capabilities(caps)

        # Network
        caps.network_online = await self._check_network()
        caps.network_type = await self._detect_network_type()

        self.device_cache = caps
        logger.info(f"Detected device: {caps.category}, {caps.os} {caps.architecture}, "
                   f"RAM: {caps.total_memory_mb}MB, GPU: {caps.gpu_name} ({caps.gpu_vram_mb}MB)")
        return caps

    def _detect_device_category(self, caps: DeviceCapabilities) -> DeviceCategory:
        """Determine device category from OS and hardware."""
        system = caps.os

        if system == "linux":
            # Check for Android
            if Path("/system/build.prop").exists():
                # Could be phone or tablet - check display size or build props
                return DeviceCategory.ANDROID_PHONE
            # Check for Termux
            if "com.termux" in str(Path.home()):
                return DeviceCategory.ANDROID_PHONE
            return DeviceCategory.DESKTOP_LINUX

        if system == "darwin":
            return DeviceCategory.DESKTOP_MACOS

        if system == "windows":
            return DeviceCategory.DESKTOP_WINDOWS

        return DeviceCategory.UNKNOWN

    async def _detect_gpu(self, caps: DeviceCapabilities):
        """Detect GPU capabilities."""
        # Try nvidia-smi
        try:
            result = subprocess.run(
                ["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader,nounits"],
                capture_output=True, text=True, timeout=5
            )
            if result.returncode == 0:
                lines = result.stdout.strip().split("\n")
                if lines:
                    name, vram = lines[0].split(", ")
                    caps.gpu_name = name.strip()
                    caps.gpu_vram_mb = int(vram.strip())
                    return
        except Exception:
            pass

        # Try rocm-smi (AMD)
        try:
            result = subprocess.run(
                ["rocm-smi", "--showproductname", "--showmeminfo", "vram"],
                capture_output=True, text=True, timeout=5
            )
            if result.returncode == 0:
                # Parse ROCm output
                pass
        except Exception:
            pass

        # Try intel_gpu_top or lspci
        try:
            result = subprocess.run(
                ["lspci", "-nn"], capture_output=True, text=True, timeout=5
            )
            if "VGA" in result.stdout or "3D" in result.stdout:
                for line in result.stdout.split("\n"):
                    if "VGA" in line or "3D" in line:
                        caps.gpu_name = line.split(":")[-1].strip()
                        break
        except Exception:
            pass

    async def _detect_android_capabilities(self, caps: DeviceCapabilities):
        """Detect Android-specific capabilities."""
        # API level
        try:
            with open("/system/build.prop") as f:
                for line in f:
                    if line.startswith("ro.build.version.sdk="):
                        caps.android_api_level = int(line.split("=")[1].strip())
                        break
        except Exception:
            pass

        # Termux
        caps.has_termux = "com.termux" in str(Path.home())

        # Root access
        caps.has_root = Path("/system/xbin/su").exists() or Path("/system/bin/su").exists()

        # CPU features
        try:
            with open("/proc/cpuinfo") as f:
                cpuinfo = f.read()
                if "asimd" in cpuinfo.lower():
                    caps.cpu_features.append("neon")
                if "aes" in cpuinfo.lower():
                    caps.cpu_features.append("aes")
                if "sha1" in cpuinfo.lower() or "sha2" in cpuinfo.lower():
                    caps.cpu_features.append("sha")
        except Exception:
            pass

    async def _check_network(self) -> bool:
        """Check network connectivity."""
        try:
            import socket
            socket.create_connection(("8.8.8.8", 53), timeout=3)
            return True
        except Exception:
            return False

    async def _detect_network_type(self) -> str:
        """Detect network connection type."""
        # This would need platform-specific implementation
        # For now, return unknown
        return "unknown"

    def get_model_requirements(self, model_id: str, model_format: ModelFormat) -> ModelRequirements:
        """Get requirements for a specific model."""
        # This would be populated from model registry
        # For now, return defaults based on format
        defaults = {
            ModelFormat.GGUF: ModelRequirements(
                format=ModelFormat.GGUF,
                min_vram_mb=2048,
                min_ram_mb=4096,
                min_storage_mb=2048,
                required_gpu=False,
                supported_runtimes=["llama.cpp", "onnx"],
                quantizations=["q4_k_m", "q5_k_m", "q8_0", "f16"],
            ),
            ModelFormat.ONNX: ModelRequirements(
                format=ModelFormat.ONNX,
                min_vram_mb=1024,
                min_ram_mb=2048,
                min_storage_mb=1024,
                required_gpu=False,
                supported_runtimes=["onnxruntime", "onnxruntime-web"],
            ),
            ModelFormat.SAFETENSORS: ModelRequirements(
                format=ModelFormat.SAFETENSORS,
                min_vram_mb=8192,
                min_ram_mb=16384,
                min_storage_mb=8192,
                required_gpu=True,
                supported_runtimes=["diffusers", "comfyui"],
            ),
            ModelFormat.COMFYUI_WORKFLOW: ModelRequirements(
                format=ModelFormat.COMFYUI_WORKFLOW,
                min_vram_mb=8192,
                min_ram_mb=16384,
                min_storage_mb=4096,
                required_gpu=True,
                supported_runtimes=["comfyui"],
            ),
        }
        return defaults.get(model_format, ModelRequirements(format=model_format))

    async def score_route(self, route: ExecutionRoute, context: RoutingContext) -> RouteCandidate:
        """Score a specific route for the given context."""
        handler = self.route_handlers.get(route)
        if not handler:
            return RouteCandidate(
                route=route,
                score=0,
                compatible=False,
                reason="No handler registered"
            )

        return await handler.score(context)

    async def select_best_route(self, context: RoutingContext) -> RouteCandidate:
        """Select the best execution route."""
        # Ensure device is detected
        if not context.device:
            context.device = await self.detect_device()

        # Score all routes
        candidates = []
        for route in ExecutionRoute:
            candidate = await self.score_route(route, context)
            candidates.append(candidate)

        # Filter compatible
        compatible = [c for c in candidates if c.compatible]

        if not compatible:
            # Return best incompatible with reason
            best = max(candidates, key=lambda c: c.score)
            logger.warning(f"No compatible routes for {context.model_id}. Best: {best.route} ({best.reason})")
            return best

        # Sort by score (highest first)
        compatible.sort(key=lambda c: c.score, reverse=True)

        best = compatible[0]
        logger.info(f"Selected route: {best.route} (score: {best.score:.2f}, "
                   f"latency: ~{best.estimated_latency_ms}ms, cost: ${best.estimated_cost_usd:.4f})")
        return best

    async def execute(self, context: RoutingContext, request: dict) -> dict:
        """Execute request using the best route."""
        best_route = await self.select_best_route(context)

        if not best_route.compatible:
            return {
                "success": False,
                "error": f"No compatible execution route: {best_route.reason}",
                "route": str(best_route.route),
                "candidates": [
                    {"route": str(c.route), "score": c.score, "reason": c.reason}
                    for c in await self._get_all_candidates(context)
                ]
            }

        handler = self.route_handlers[best_route.route]
        try:
            result = await handler.execute(request, context)
            result["route"] = str(best_route.route)
            return result
        except Exception as e:
            logger.error(f"Route {best_route.route} failed: {e}")
            # Try fallback routes
            for candidate in await self._get_all_candidates(context):
                if candidate.route != best_route.route and candidate.compatible:
                    logger.info(f"Trying fallback: {candidate.route}")
                    try:
                        handler = self.route_handlers[candidate.route]
                        result = await handler.execute(request, context)
                        result["route"] = str(candidate.route)
                        result["fallback_from"] = str(best_route.route)
                        return result
                    except Exception as e2:
                        logger.warning(f"Fallback {candidate.route} also failed: {e2}")
                        continue

            return {
                "success": False,
                "error": f"All routes failed. Primary: {best_route.route} ({e})",
                "route": str(best_route.route)
            }

    async def _get_all_candidates(self, context: RoutingContext) -> list[RouteCandidate]:
        """Get scored candidates for all routes."""
        candidates = []
        for route in ExecutionRoute:
            candidate = await self.score_route(route, context)
            candidates.append(candidate)
        return candidates


class RouteHandler:
    """Base class for route handlers."""

    def __init__(self, config: dict):
        self.config = config

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score this route for the context."""
        raise NotImplementedError

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute the request."""
        raise NotImplementedError

    def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if route is available."""
        return True, "Available"