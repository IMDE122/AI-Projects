"""Recraft Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudRecraftHandler(CloudProviderHandler):
    """Handler for Recraft cloud provider."""

    def _get_api_key_env(self) -> str:
        return "RECRAFT_API_KEY"

    def _get_base_url(self) -> str:
        return "https://external.api.recraft.ai/v1"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]

    def _get_supported_tasks(self) -> list[str]:
        return ["image"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_RECRAFT

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate Recraft cost."""
        return 0.04  # ~$0.04 per image

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via Recraft API."""
        if not self.api_key:
            raise RuntimeError("RECRAFT_API_KEY not configured")

        url = f"{self.base_url}/images/generations"

        payload = {
            "prompt": request.get("prompt", ""),
            "style": request.get("style", "realistic_image"),
            "size": self._get_size(request.get("aspect_ratio", "1:1")),
            "n": request.get("count", 1),
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=120)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"Recraft generation failed: {error}")

                result = await resp.json()
                urls = [item.get("url") for item in result.get("data", []) if item.get("url")]

                return {
                    "success": True,
                    "data": {"urls": urls, "provider": "recraft"},
                    "route": "cloud:recraft"
                }

    def _get_size(self, aspect_ratio: str) -> str:
        """Convert aspect ratio to Recraft size."""
        sizes = {
            "1:1": "1024x1024",
            "16:9": "1920x1080",
            "9:16": "1080x1920",
            "4:3": "1024x768",
            "3:2": "1024x682",
            "21:9": "1920x822",
        }
        return sizes.get(aspect_ratio, "1024x1024")