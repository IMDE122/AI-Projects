"""Connected ComfyUI Execution Route Handler.

Handles communication with a connected ComfyUI server (local or remote) for workflow execution.
"""

from __future__ import annotations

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
class ComfyUIInfo:
    """Information about connected ComfyUI server."""
    url: str
    available: bool = False
    version: str = ""
    models: dict[str, list[str]] = None
    extensions: list[str] = None
    gpu_info: dict = None
    last_check: float = 0

    def __post_init__(self):
        if self.models is None:
            self.models = {}
        if self.extensions is None:
            self.extensions = []
        if self.gpu_info is None:
            self.gpu_info = {}


class ConnectedComfyUIHandler(RouteHandler):
    """Handler for connected ComfyUI execution."""

    def __init__(self, config: dict):
        super().__init__(config)
        self.comfyui_url = config.get("comfyui_url", "http://localhost:8188")
        self.comfyui_video_url = config.get("comfyui_video_url", "http://localhost:8188")
        self.timeout = config.get("comfyui_timeout", 30)
        self.info = ComfyUIInfo(url=self.comfyui_url)
        self._session: Optional[aiohttp.ClientSession] = None

    async def _get_session(self) -> aiohttp.ClientSession:
        """Get or create HTTP session."""
        if self._session is None or self._session.closed:
            timeout = aiohttp.ClientTimeout(total=self.timeout)
            self._session = aiohttp.ClientSession(timeout=timeout)
        return self._session

    async def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if ComfyUI is available."""
        await self.refresh_info()

        if not self.info.available:
            return False, f"ComfyUI not reachable at {self.comfyui_url}"

        # Check model compatibility
        model_format = context.model_format
        if model_format == ModelFormat.COMFYUI_WORKFLOW:
            return True, f"ComfyUI available at {self.comfyui_url} (workflow execution)"
        elif model_format == ModelFormat.SAFETENSORS:
            # Check if required models are available
            checkpoints = self.info.models.get("checkpoints", [])
            if checkpoints:
                return True, f"ComfyUI available with {len(checkpoints)} checkpoints"
            return False, "ComfyUI available but no checkpoint models loaded"
        elif model_format == ModelFormat.ONNX:
            # ComfyUI can run ONNX via extensions
            return True, f"ComfyUI available (ONNX support via extensions)"

        return True, f"ComfyUI available at {self.comfyui_url}"

    async def refresh_info(self) -> ComfyUIInfo:
        """Refresh ComfyUI server info."""
        session = await self._get_session()

        try:
            # Check health
            async with session.get(f"{self.comfyui_url}/system_stats", timeout=10) as resp:
                if resp.status != 200:
                    self.info.available = False
                    return self.info

                self.info.available = True
                stats = await resp.json()
                self.info.gpu_info = stats.get("devices", [{}])[0] if stats.get("devices") else {}
                self.info.last_check = time.time()

            # Get model info
            try:
                async with session.get(f"{self.comfyui_url}/object_info/CheckpointLoaderSimple", timeout=10) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        options = data.get("CheckpointLoaderSimple", {}).get("input", {}).get("required", {}).get("ckpt_name", [[]])[0]
                        if isinstance(options, list):
                            self.info.models["checkpoints"] = options
            except Exception:
                pass

            # Get diffusion models
            try:
                async with session.get(f"{self.comfyui_url}/object_info/UNETLoader", timeout=10) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        options = data.get("UNETLoader", {}).get("input", {}).get("required", {}).get("unet_name", [[]])[0]
                        if isinstance(options, list):
                            self.info.models["diffusion_models"] = options
            except Exception:
                pass

            # Get VAEs
            try:
                async with session.get(f"{self.comfyui_url}/object_info/VAELoader", timeout=10) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        options = data.get("VAELoader", {}).get("input", {}).get("required", {}).get("vae_name", [[]])[0]
                        if isinstance(options, list):
                            self.info.models["vae"] = options
            except Exception:
                pass

            # Get LoRAs
            try:
                async with session.get(f"{self.comfyui_url}/object_info/LoraLoaderModelOnly", timeout=10) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        options = data.get("LoraLoaderModelOnly", {}).get("input", {}).get("required", {}).get("lora_name", [[]])[0]
                        if isinstance(options, list):
                            self.info.models["loras"] = options
            except Exception:
                pass

            logger.info(f"ComfyUI refreshed: {len(self.info.models.get('checkpoints', []))} checkpoints, "
                       f"{len(self.info.models.get('diffusion_models', []))} diffusion models")

        except Exception as e:
            logger.warning(f"Failed to refresh ComfyUI info: {e}")
            self.info.available = False

        return self.info

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score ComfyUI route."""
        available, reason = await self.check_availability(context)
        if not available:
            return RouteCandidate(
                route=ExecutionRoute.CONNECTED_COMFYUI,
                score=0,
                compatible=False,
                reason=reason
            )

        # Check if ComfyUI supports the task
        model_format = context.model_format
        task_type = context.task_type

        # ComfyUI is excellent for video/image generation with workflows
        score = 75.0  # Base score

        if task_type in ("video", "image") and model_format == ModelFormat.COMFYUI_WORKFLOW:
            score += 20  # Best for workflow-based video/image
        elif task_type in ("video", "image") and model_format == ModelFormat.SAFETENSORS:
            score += 15  # Good for model-based generation
        elif task_type == "text":
            score -= 10  # Not ideal for pure text generation

        # GPU availability bonus
        if self.info.gpu_info:
            vram = self.info.gpu_info.get("vram_total", 0) // (1024 * 1024)
            if vram >= 16000:
                score += 10
            elif vram >= 8000:
                score += 5

        # Model availability bonus
        if context.model_id in self.info.models.get("checkpoints", []) or \
           context.model_id in self.info.models.get("diffusion_models", []):
            score += 15

        # Extensions bonus
        extensions = self.info.extensions
        if "comfyui-video" in extensions or "ComfyUI-VideoHelperSuite" in extensions:
            score += 5

        estimated_latency = self._estimate_latency(context.model_requirements, task_type)

        return RouteCandidate(
            route=ExecutionRoute.CONNECTED_COMFYUI,
            score=max(0, score),
            compatible=True,
            reason=f"ComfyUI at {self.comfyui_url} (GPU: {self.info.gpu_info.get('name', 'unknown')})",
            estimated_latency_ms=estimated_latency,
            estimated_cost_usd=0.0,
            requires_network=self.comfyui_url != "http://localhost:8188",
            model_format=model_format
        )

    def _estimate_latency(self, requirements: ModelRequirements, task_type: str) -> int:
        """Estimate ComfyUI execution latency."""
        base_latency = {
            "text": 2000,
            "image": 5000,
            "video": 30000,
            "audio": 3000,
        }.get(task_type, 5000)

        scale = max(requirements.min_vram_mb / 8192, 0.5)
        return int(base_latency * scale)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute workflow via ComfyUI."""
        if not self.info.available:
            await self.refresh_info()
            if not self.info.available:
                raise RuntimeError("ComfyUI not available")

        # Use the existing ComfyUI client from OpenMontage tools
        # This integrates with the existing comfyui_video.py tool
        from tools._comfyui.client import ComfyUIClient

        client = ComfyUIClient(
            server_url=self.comfyui_video_url if context.task_type == "video" else self.comfyui_url,
            capability=context.task_type
        )

        if not client.is_available():
            raise RuntimeError("ComfyUI server not reachable")

        try:
            if context.model_format == ModelFormat.COMFYUI_WORKFLOW:
                # Custom workflow execution
                workflow_json = request.get("workflow_json")
                workflow_path = request.get("workflow_path")
                output_node = request.get("output_node")

                if not workflow_json and not workflow_path:
                    raise RuntimeError("Custom workflow requires workflow_json or workflow_path")
                if not output_node:
                    raise RuntimeError("Custom workflow requires output_node")

                if workflow_json:
                    import json
                    workflow = json.loads(workflow_json)
                else:
                    from pathlib import Path
                    workflow = ComfyUIClient.load_workflow(Path(workflow_path))

                output_path = request.get("output_path", f"comfyui_{context.task_type}_{int(time.time())}.mp4")
                paths = client.generate(
                    workflow,
                    output_node=output_node,
                    dest=output_path,
                    timeout=request.get("timeout_seconds", 3600),
                )

                return {
                    "success": True,
                    "data": {
                        "output": str(paths[0]),
                        "workflow": "custom",
                    },
                    "route": "comfyui:connected",
                    "artifacts": [str(p) for p in paths]
                }

            else:
                # Model-based generation (use existing video/image tools)
                # This would integrate with the existing comfyui_video.py and comfyui_image.py
                return {
                    "success": True,
                    "data": {
                        "execution_mode": "comfyui_model",
                        "model": context.model_id,
                        "message": "Use comfyui_video/comfyui_image tools for model-based generation"
                    },
                    "route": "comfyui:connected",
                    "requires_tool_execution": True,
                    "tool": "comfyui_video" if context.task_type == "video" else "comfyui_image",
                    "tool_inputs": {
                        "model_family": request.get("model_family", "wan2.2"),
                        "operation": request.get("operation", "text_to_video"),
                        "prompt": request.get("prompt", ""),
                        **request.get("parameters", {})
                    }
                }

        except Exception as e:
            raise RuntimeError(f"ComfyUI execution failed: {e}")

    async def close(self):
        """Close session."""
        if self._session and not self._session.closed:
            await self._session.close()


from dataclasses import dataclass