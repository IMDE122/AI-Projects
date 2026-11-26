"""Android Native Execution Route Handler.

Handles communication with Android native companion app running llama.cpp/ONNX Runtime.
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
from dataclasses import dataclass
from typing import Any, Optional

import aiohttp

from ..adaptive_router import (
    DeviceCapabilities,
    ExecutionRoute,
    ModelFormat,
    ModelRequirements,
    RouteCandidate,
    RouteHandler,
    RoutingContext,
)

logger = logging.getLogger(__name__)


@dataclass
class AndroidRuntimeInfo:
    """Information about connected Android runtime."""
    connected: bool = False
    version: str = ""
    supported_formats: list[ModelFormat] = None
    loaded_models: list[str] = None
    available_memory_mb: int = 0
    total_memory_mb: int = 0
    gpu_available: bool = False
    gpu_name: str = ""
    gpu_vram_mb: int = 0
    last_ping: float = 0

    def __post_init__(self):
        if self.supported_formats is None:
            self.supported_formats = []
        if self.loaded_models is None:
            self.loaded_models = []


class AndroidNativeHandler(RouteHandler):
    """Handler for Android native local inference."""

    def __init__(self, config: dict):
        super().__init__(config)
        self.runtime_info = AndroidRuntimeInfo()
        self.bridge_url = config.get("android_bridge_url", "http://localhost:8081")
        self.ws_url = config.get("android_ws_url", "ws://localhost:8081/ws")
        self.connection_timeout = config.get("android_connection_timeout", 10)
        self.inference_timeout = config.get("android_inference_timeout", 300)
        self._session: Optional[aiohttp.ClientSession] = None
        self._ws: Optional[aiohttp.ClientWebSocketResponse] = None

    async def _get_session(self) -> aiohttp.ClientSession:
        """Get or create HTTP session."""
        if self._session is None or self._session.closed:
            timeout = aiohttp.ClientTimeout(total=self.connection_timeout)
            self._session = aiohttp.ClientSession(timeout=timeout)
        return self._session

    async def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if Android runtime is available."""
        # Only available on Android devices
        if context.device and context.device.category not in (
            DeviceCapabilities.ANDROID_PHONE,
            DeviceCapabilities.ANDROID_TABLET
        ):
            return False, "Not an Android device"

        # Try to connect to bridge
        try:
            session = await self._get_session()
            async with session.get(f"{self.bridge_url}/health", timeout=5) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    self.runtime_info.connected = True
                    self.runtime_info.version = data.get("version", "unknown")
                    self.runtime_info.supported_formats = [
                        ModelFormat(f) for f in data.get("supported_formats", [])
                    ]
                    self.runtime_info.loaded_models = data.get("loaded_models", [])
                    self.runtime_info.available_memory_mb = data.get("available_memory_mb", 0)
                    self.runtime_info.total_memory_mb = data.get("total_memory_mb", 0)
                    self.runtime_info.gpu_available = data.get("gpu_available", False)
                    self.runtime_info.gpu_name = data.get("gpu_name", "")
                    self.runtime_info.gpu_vram_mb = data.get("gpu_vram_mb", 0)
                    self.runtime_info.last_ping = time.time()
                    return True, f"Android runtime v{self.runtime_info.version} connected"
        except Exception as e:
            self.runtime_info.connected = False
            return False, f"Android bridge not reachable: {e}"

        return False, "Android bridge not responding"

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score Android native route."""
        available, reason = await self.check_availability(context)
        if not available:
            return RouteCandidate(
                route=ExecutionRoute.ANDROID_NATIVE,
                score=0,
                compatible=False,
                reason=reason
            )

        # Check model format compatibility
        model_format = context.model_format
        if model_format not in self.runtime_info.supported_formats:
            return RouteCandidate(
                route=ExecutionRoute.ANDROID_NATIVE,
                score=0,
                compatible=False,
                reason=f"Model format {model_format} not supported by Android runtime"
            )

        # Check memory requirements
        requirements = context.model_requirements
        if requirements.min_ram_mb > self.runtime_info.available_memory_mb:
            return RouteCandidate(
                route=ExecutionRoute.ANDROID_NATIVE,
                score=0,
                compatible=False,
                reason=f"Insufficient RAM: need {requirements.min_ram_mb}MB, have {self.runtime_info.available_memory_mb}MB"
            )

        if requirements.required_gpu and not self.runtime_info.gpu_available:
            return RouteCandidate(
                route=ExecutionRoute.ANDROID_NATIVE,
                score=0,
                compatible=False,
                reason="Model requires GPU but Android runtime has no GPU"
            )

        if requirements.min_vram_mb > self.runtime_info.gpu_vram_mb and self.runtime_info.gpu_available:
            return RouteCandidate(
                route=ExecutionRoute.ANDROID_NATIVE,
                score=0,
                compatible=False,
                reason=f"Insufficient VRAM: need {requirements.min_vram_mb}MB, have {self.runtime_info.gpu_vram_mb}MB"
            )

        # Calculate score based on:
        # - Native execution (no network) = high score
        # - Available memory headroom
        # - GPU availability for GPU models
        score = 90.0  # Base score for native execution

        # Memory headroom bonus
        ram_headroom = (self.runtime_info.available_memory_mb - requirements.min_ram_mb) / max(requirements.min_ram_mb, 1)
        score += min(ram_headroom * 10, 10)

        # GPU bonus
        if self.runtime_info.gpu_available and requirements.required_gpu:
            score += 10

        # Model already loaded bonus
        if context.model_id in self.runtime_info.loaded_models:
            score += 15

        # Battery penalty if low and not charging
        if context.device and context.device.battery_level is not None:
            if context.device.battery_level < 20 and not context.device.is_charging:
                score -= 20
            elif context.device.battery_level < 50 and not context.device.is_charging:
                score -= 10

        # Estimate latency (local inference is fast)
        estimated_latency = self._estimate_latency(requirements, context.task_type)

        return RouteCandidate(
            route=ExecutionRoute.ANDROID_NATIVE,
            score=max(0, score),
            compatible=True,
            reason=f"Android native: {self.runtime_info.version}, {self.runtime_info.available_memory_mb}MB RAM",
            estimated_latency_ms=estimated_latency,
            estimated_cost_usd=0.0,
            requires_network=False,
            model_format=model_format
        )

    def _estimate_latency(self, requirements: ModelRequirements, task_type: str) -> int:
        """Estimate inference latency in milliseconds."""
        # Rough estimates based on model size and task
        base_latency = {
            "text": 500,
            "image": 3000,
            "video": 15000,
            "audio": 2000,
        }.get(task_type, 2000)

        # Scale by model size (RAM requirement as proxy)
        scale = max(requirements.min_ram_mb / 4096, 0.5)
        return int(base_latency * scale)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute inference on Android runtime."""
        if not self.runtime_info.connected:
            available, _ = await self.check_availability(context)
            if not available:
                raise RuntimeError("Android runtime not available")

        session = await self._get_session()

        # Prepare inference request
        inference_request = {
            "model_id": context.model_id,
            "model_format": context.model_format.value,
            "task_type": context.task_type,
            "inputs": request,
            "parameters": request.get("parameters", {}),
        }

        try:
            async with session.post(
                f"{self.bridge_url}/inference",
                json=inference_request,
                timeout=aiohttp.ClientTimeout(total=self.inference_timeout)
            ) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"Inference failed: {error}")

                result = await resp.json()
                return {
                    "success": True,
                    "data": result,
                    "route": "android:native"
                }

        except asyncio.TimeoutError:
            raise RuntimeError(f"Inference timed out after {self.inference_timeout}s")
        except Exception as e:
            raise RuntimeError(f"Android inference error: {e}")

    async def load_model(self, model_id: str, model_path: str) -> dict:
        """Load a model on the Android runtime."""
        session = await self._get_session()

        try:
            async with session.post(
                f"{self.bridge_url}/models/load",
                json={"model_id": model_id, "model_path": model_path},
                timeout=aiohttp.ClientTimeout(total=60)
            ) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    return {"success": False, "error": error}

                result = await resp.json()
                if result.get("success"):
                    self.runtime_info.loaded_models.append(model_id)
                return result

        except Exception as e:
            return {"success": False, "error": str(e)}

    async def unload_model(self, model_id: str) -> dict:
        """Unload a model from the Android runtime."""
        session = await self._get_session()

        try:
            async with session.post(
                f"{self.bridge_url}/models/unload",
                json={"model_id": model_id},
                timeout=aiohttp.ClientTimeout(total=30)
            ) as resp:
                result = await resp.json()
                if result.get("success") and model_id in self.runtime_info.loaded_models:
                    self.runtime_info.loaded_models.remove(model_id)
                return result

        except Exception as e:
            return {"success": False, "error": str(e)}

    async def discover_local_models(self, search_paths: list[str] = None) -> list[dict]:
        """Discover local model files on Android device."""
        session = await self._get_session()

        try:
            async with session.post(
                f"{self.bridge_url}/models/discover",
                json={"search_paths": search_paths or ["/storage/emulated/0/Models", "/data/local/tmp/models"]},
                timeout=aiohttp.ClientTimeout(total=30)
            ) as resp:
                if resp.status != 200:
                    return []

                result = await resp.json()
                return result.get("models", [])

        except Exception as e:
            logger.error(f"Model discovery failed: {e}")
            return []

    async def close(self):
        """Close connections."""
        if self._session and not self._session.closed:
            await self._session.close()
        if self._ws and not self._ws.closed:
            await self._ws.close()