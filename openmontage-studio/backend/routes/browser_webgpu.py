"""Browser WebGPU Execution Route Handler.

Handles local inference in the browser using WebGPU.
"""

from __future__ import annotations

import logging
from typing import Any, Optional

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


class BrowserWebGPUHandler(RouteHandler):
    """Handler for browser WebGPU inference."""

    def __init__(self, config: dict):
        super().__init__(config)
        self.supported_formats = {
            ModelFormat.ONNX,
            ModelFormat.GGUF,  # via transformers.js or custom WASM
        }
        # Known WebGPU-compatible model architectures
        self.webgpu_models = {
            "llama", "mistral", "gemma", "phi", "qwen", "deepseek",
            "stable-diffusion", "flux", "sdxl", "sd3",
            "whisper", "bert", "clip"
        }

    async def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if WebGPU is available in browser."""
        # This check is done on the frontend and reported via browser_capabilities
        browser_caps = context.browser_capabilities
        webgpu_supported = browser_caps.get("webgpu_supported", False)
        webgpu_adapter = browser_caps.get("webgpu_adapter", "")

        if not webgpu_supported:
            return False, "WebGPU not supported in this browser"

        if not webgpu_adapter:
            return False, "No WebGPU adapter available"

        return True, f"WebGPU available: {webgpu_adapter}"

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score browser WebGPU route."""
        available, reason = await self.check_availability(context)
        if not available:
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WEBGPU,
                score=0,
                compatible=False,
                reason=reason
            )

        # Check model format compatibility
        model_format = context.model_format
        if model_format not in self.supported_formats:
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WEBGPU,
                score=0,
                compatible=False,
                reason=f"Model format {model_format} not supported in WebGPU"
            )

        # Check model architecture compatibility
        model_arch = context.model_requirements.architectures[0] if context.model_requirements.architectures else "unknown"
        if model_arch not in self.webgpu_models and model_format != ModelFormat.ONNX:
            # ONNX is generally supported via onnxruntime-web
            pass  # Allow but with lower confidence

        # Check memory requirements
        browser_caps = context.browser_capabilities
        device_memory = browser_caps.get("device_memory_gb", 4) * 1024  # MB
        gpu_memory = browser_caps.get("gpu_memory_mb", 0)

        requirements = context.model_requirements
        if requirements.min_ram_mb > device_memory * 0.8:  # Leave 20% for browser
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WEBGPU,
                score=0,
                compatible=False,
                reason=f"Insufficient device memory: need {requirements.min_ram_mb}MB, have ~{device_memory}MB"
            )

        if requirements.required_gpu and requirements.min_vram_mb > gpu_memory * 0.8:
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WEBGPU,
                score=0,
                compatible=False,
                reason=f"Insufficient GPU memory: need {requirements.min_vram_mb}MB, have ~{gpu_memory}MB"
            )

        # Calculate score
        score = 80.0  # Base score for local browser execution

        # Memory headroom
        if device_memory > requirements.min_ram_mb * 2:
            score += 10

        # GPU memory headroom
        if gpu_memory > requirements.min_vram_mb * 2:
            score += 10

        # Architecture match
        if model_arch in self.webgpu_models:
            score += 5

        # ONNX has good WebGPU support via onnxruntime-web
        if model_format == ModelFormat.ONNX:
            score += 5

        # Estimate latency
        estimated_latency = self._estimate_latency(requirements, context.task_type, gpu_memory)

        return RouteCandidate(
            route=ExecutionRoute.BROWSER_WEBGPU,
            score=max(0, score),
            compatible=True,
            reason=f"Browser WebGPU: {browser_caps.get('webgpu_adapter', 'unknown')}",
            estimated_latency_ms=estimated_latency,
            estimated_cost_usd=0.0,
            requires_network=False,
            model_format=model_format
        )

    def _estimate_latency(self, requirements: ModelRequirements, task_type: str, gpu_memory: int) -> int:
        """Estimate WebGPU inference latency."""
        # WebGPU is slower than native but faster than WASM
        base_latency = {
            "text": 1000,
            "image": 5000,
            "video": 30000,
            "audio": 3000,
        }.get(task_type, 5000)

        # Scale by model size
        scale = max(requirements.min_ram_mb / 4096, 0.5)

        # GPU memory pressure
        if gpu_memory > 0 and requirements.min_vram_mb > gpu_memory * 0.5:
            scale *= 1.5  # Memory pressure

        return int(base_latency * scale)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute inference via WebGPU.

        This is called from the frontend via WebSocket or HTTP.
        The actual inference runs in the browser, so this just coordinates.
        """
        # The actual execution happens in the browser
        # This handler just validates and coordinates
        browser_caps = context.browser_capabilities

        return {
            "success": True,
            "data": {
                "execution_mode": "browser_webgpu",
                "adapter": browser_caps.get("webgpu_adapter"),
                "device_memory_gb": browser_caps.get("device_memory_gb"),
                "message": "Inference will execute in browser via WebGPU"
            },
            "route": "browser:webgpu",
            "requires_frontend_execution": True,
            "frontend_config": {
                "runtime": "webgpu",
                "model_id": context.model_id,
                "model_format": context.model_format.value,
                "task_type": context.task_type,
                "inputs": request,
            }
        }