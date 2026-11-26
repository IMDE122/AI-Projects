"""HeyGen Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudHeyGenHandler(CloudProviderHandler):
    """Handler for HeyGen cloud provider."""

    def _get_api_key_env(self) -> str:
        return "HEYGEN_API_KEY"

    def _get_base_url(self) -> str:
        return "https://api.heygen.com/v2"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]

    def _get_supported_tasks(self) -> list[str]:
        return ["video"]  # HeyGen is video-focused

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_HEYGEN

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate HeyGen cost."""
        # HeyGen pricing (approximate per minute)
        duration = request.get("duration", 60)  # seconds
        return (duration / 60) * 0.50  # $0.50/minute

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via HeyGen API."""
        if not self.api_key:
            raise RuntimeError("HEYGEN_API_KEY not configured")

        # HeyGen Video Agent endpoint
        url = f"{self.base_url}/video/generate"

        payload = {
            "prompt": request.get("prompt", ""),
            "aspect_ratio": request.get("aspect_ratio", "16:9"),
            "duration": request.get("duration", 30),
        }

        # Add optional parameters
        if "avatar_id" in request:
            payload["avatar_id"] = request["avatar_id"]
        if "voice_id" in request:
            payload["voice_id"] = request["voice_id"]

        headers = {
            "X-Api-Key": self.api_key,
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"HeyGen submission failed: {error}")

                result = await resp.json()
                video_id = result.get("data", {}).get("video_id")

                if not video_id:
                    raise RuntimeError(f"HeyGen: No video_id in response: {result}")

                # Poll for completion
                return await self._poll_for_video(session, video_id, headers)

    async def _poll_for_video(self, session: aiohttp.ClientSession, video_id: str, headers: dict) -> dict:
        """Poll for video completion."""
        poll_url = f"{self.base_url}/video/status"
        max_polls = 300  # 10 minutes max
        poll_interval = 3  # seconds

        for _ in range(max_polls):
            await asyncio.sleep(poll_interval)
            async with session.get(f"{poll_url}?video_id={video_id}", headers=headers) as resp:
                if resp.status != 200:
                    continue
                result = await resp.json()

                status = result.get("data", {}).get("status")
                if status == "completed":
                    video_url = result.get("data", {}).get("video_url")
                    return {
                        "success": True,
                        "data": {"url": video_url, "provider": "heygen"},
                        "route": "cloud:heygen"
                    }
                elif status == "failed":
                    error = result.get("data", {}).get("error", "Unknown error")
                    raise RuntimeError(f"HeyGen generation failed: {error}")

        raise RuntimeError("HeyGen generation timed out")


import asyncio