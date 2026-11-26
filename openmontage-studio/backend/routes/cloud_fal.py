"""fal.ai Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudFALHandler(CloudProviderHandler):
    """Handler for fal.ai cloud provider."""

    def _get_api_key_env(self) -> str:
        return "FAL_KEY"

    def _get_base_url(self) -> str:
        return "https://fal.run/fal-ai"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]  # fal.ai uses their own model hosting

    def _get_supported_tasks(self) -> list[str]:
        return ["video", "image", "audio"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_FAL

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate fal.ai cost."""
        # fal.ai pricing (approximate)
        costs = {
            "video": {
                "seedance_2_0": 0.75,
                "veo_3_1": 1.50,
                "kling_pro": 0.50,
                "minimax": 0.40,
                "ltx_distilled": 0.10,
            },
            "image": {
                "flux_pro": 0.05,
                "flux_dev": 0.03,
                "flux_schnell": 0.01,
            },
            "audio": 0.02,
        }
        model = request.get("model", "default")
        return costs.get(task_type, {}).get(model, 0.50)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via fal.ai API."""
        if not self.api_key:
            raise RuntimeError("FAL_KEY not configured")

        model = request.get("model", "auto")
        task_type = context.task_type

        # Map model to fal.ai endpoint
        endpoint_map = {
            "video": {
                "seedance_2_0": "seedance/v1/pro",
                "seedance_2_0_fast": "seedance/v1/lite",
                "veo_3_1": "veo3/v1/fast",
                "kling_pro": "kling-video/v1/pro",
                "kling_v2": "kling-video/v1/standard",
                "minimax": "minimax/video-01",
                "ltx_distilled": "ltx-video/distilled",
                "sora_v2": "sora/v2",
                "runway_gen4": "runway-gen4/video",
            },
            "image": {
                "flux_1_1_pro": "flux-pro/v1.1",
                "flux_pro": "flux-pro/v1",
                "flux_dev": "flux-dev/v1",
                "flux_schnell": "flux-schnell/v1",
                "recraft_v3": "recraft/v3",
                "ideogram_v2": "ideogram/v2",
            }
        }

        endpoint = endpoint_map.get(task_type, {}).get(model)
        if not endpoint:
            # Try auto-selection
            endpoint = endpoint_map.get(task_type, {}).get("auto", list(endpoint_map.get(task_type, {}).values())[0])

        url = f"{self.base_url}/{endpoint}"

        # Prepare payload based on task type
        if task_type == "video":
            payload = {
                "prompt": request.get("prompt", ""),
                "duration": request.get("duration", 5),
                "aspect_ratio": request.get("aspect_ratio", "16:9"),
                "resolution": request.get("resolution", "720p"),
            }
            if "reference_image_url" in request:
                payload["image_url"] = request["reference_image_url"]
        elif task_type == "image":
            payload = {
                "prompt": request.get("prompt", ""),
                "aspect_ratio": request.get("aspect_ratio", "1:1"),
                "num_images": request.get("count", 1),
            }
        else:
            payload = request

        headers = {
            "Authorization": f"Key {self.api_key}",
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            # Submit request
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"fal.ai submission failed: {error}")

                result = await resp.json()

                # fal.ai returns a request_id for async operations
                request_id = result.get("request_id") or result.get("id")
                if not request_id:
                    # Synchronous result
                    return self._process_sync_result(result, task_type)

                # Poll for completion
                return await self._poll_for_result(session, request_id, task_type, headers)

    def _process_sync_result(self, result: dict, task_type: str) -> dict:
        """Process synchronous result."""
        if task_type == "video":
            video_url = result.get("video", {}).get("url") or result.get("url")
            return {
                "success": True,
                "data": {"url": video_url, "provider": "fal"},
                "route": "cloud:fal"
            }
        elif task_type == "image":
            images = result.get("images", [])
            urls = [img.get("url") for img in images if img.get("url")]
            return {
                "success": True,
                "data": {"urls": urls, "provider": "fal"},
                "route": "cloud:fal"
            }
        return {"success": True, "data": result, "route": "cloud:fal"}

    async def _poll_for_result(self, session: aiohttp.ClientSession, request_id: str, task_type: str, headers: dict) -> dict:
        """Poll for async result."""
        poll_url = f"https://fal.run/fal-ai/result/{request_id}"
        max_polls = 180  # 3 minutes max
        poll_interval = 2  # seconds

        for _ in range(max_polls):
            await asyncio.sleep(poll_interval)
            async with session.get(poll_url, headers=headers) as resp:
                if resp.status != 200:
                    continue
                result = await resp.json()

                status = result.get("status")
                if status == "completed":
                    return self._process_sync_result(result, task_type)
                elif status == "failed":
                    error = result.get("error", "Unknown error")
                    raise RuntimeError(f"fal.ai generation failed: {error}")
                # Still in progress, continue polling

        raise RuntimeError("fal.ai generation timed out")


import asyncio