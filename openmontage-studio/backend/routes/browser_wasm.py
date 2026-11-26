"""Browser WebAssembly Execution Route Handler.

Handles local inference in the browser using WebAssembly (fallback when WebGPU unavailable).
"""

from __future__ import annotations

import logging
from typing import Any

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


class BrowserWASMHandler(RouteHandler):
    """Handler for browser WebAssembly inference."""

    def __init__(self, config: dict):
        super().__init__(config)
        self.supported_formats = {
            ModelFormat.ONNX,
            ModelFormat.GGUF,  # via transformers.js with WASM backend
        }
        # Known WASM-compatible model architectures (via transformers.js, onnxruntime-web)
        self.wasm_models = {
            "llama", "mistral", "gemma", "phi", "qwen", "deepseek",
            "bert", "clip", "whisper", "wav2vec2",
            "stable-diffusion", "flux", "sdxl",  # via ONNX
        }

    async def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if WASM is available in browser."""
        browser_caps = context.browser_capabilities
        wasm_supported = browser_caps.get("wasm_supported", True)  # WASM is widely supported
        wasm_simd = browser_caps.get("wasm_simd", False)
        wasm_threads = browser_caps.get("wasm_threads", False)

        if not wasm_supported:
            return False, "WebAssembly not supported in this browser"

        features = []
        if wasm_simd:
            features.append("SIMD")
        if wasm_threads:
            features.append("Threads")

        feature_str = f" ({', '.join(features)})" if features else " (baseline)"
        return True, f"WebAssembly available{feature_str}"

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score browser WASM route."""
        available, reason = await self.check_availability(context)
        if not available:
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WASM,
                score=0,
                compatible=False,
                reason=reason
            )

        # Check model format compatibility
        model_format = context.model_format
        if model_format not in self.supported_formats:
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WASM,
                score=0,
                compatible=False,
                reason=f"Model format {model_format} not supported in WASM"
            )

        # Check memory requirements
        browser_caps = context.browser_capabilities
        device_memory = browser_caps.get("device_memory_gb", 4) * 1024  # MB

        requirements = context.model_requirements
        if requirements.min_ram_mb > device_memory * 0.7:  # WASM needs more headroom
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WASM,
                score=0,
                compatible=False,
                reason=f"Insufficient device memory for WASM: need {requirements.min_ram_mb}MB, have ~{device_memory}MB"
            )

        # GPU required models can't run in WASM
        if requirements.required_gpu:
            return RouteCandidate(
                route=ExecutionRoute.BROWSER_WASM,
                score=0,
                compatible=False,
                reason="Model requires GPU acceleration, not compatible with WASM"
            )

        # Calculate score (lower than WebGPU since WASM is slower)
        score = 60.0  # Base score for WASM fallback

        # Memory headroom
        if device_memory > requirements.min_ram_mb * 3:
            score += 10

        # SIMD/Threads bonus
        if browser_caps.get("wasm_simd"):
            score += 5
        if browser_caps.get("wasm_threads"):
            score += 5

        # Architecture match
        model_arch = context.model_requirements.architectures[0] if context.model_requirements.architectures else "unknown"
        if model_arch in self.wasm_models:
            score += 5

        # ONNX has decent WASM support via onnxruntime-web
        if model_format == ModelFormat.ONNX:
            score += 5

        # Estimate latency (WASM is significantly slower)
        estimated_latency = self._estimate_latency(requirements, context.task_type)

        return RouteCandidate(
            route=ExecutionRoute.BROWSER_WASM,
            score=max(0, score),
            compatible=True,
            reason=f"Browser WASM: SIMD={browser_caps.get('wasm_simd', False)}, Threads={browser_caps.get('wasm_threads', False)}",
            estimated_latency_ms=estimated_latency,
            estimated_cost_usd=0.0,
            requires_network=False,
            model_format=model_format
        )

    def _estimate_latency(self, requirements: ModelRequirements, task_type: str) -> int:
        """Estimate WASM inference latency."""
        # WASM is typically 3-10x slower than WebGPU
        base_latency = {
            "text": 5000,
            "image": 30000,
            "video": 120000,
            "audio": 10000,
        }.get(task_type, 20000)

        scale = max(requirements.min_ram_mb / 4096, 0.5)
        return int(base_latency * scale)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute inference via WASM.

        This is called from the frontend via WebSocket or HTTP.
        The actual inference runs in the browser.
        """
        browser_caps = context.browser_capabilities

        return {
            "success": True,
            "data": {
                "execution_mode": "browser_wasm",
                "simd": browser_caps.get("wasm_simd", False),
                "threads": browser_caps.get("wasm_threads", False),
                "device_memory_gb": browser_caps.get("device_memory_gb"),
                "message": "Inference will execute in browser via WebAssembly"
            },
            "route": "browser:wasm",
            "requires_frontend_execution": True,
            "frontend_config": {
                "runtime": "wasm",
                "model_id": context.model_id,
                "model_format": context.model_format.value,
                "task_type": context.task_type,
                "inputs": request,
            }
        }