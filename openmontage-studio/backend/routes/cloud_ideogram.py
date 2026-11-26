"""Ideogram Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudIdeogramHandler(CloudProviderHandler):
    """Handler for Ideogram cloud provider."""

    def _get_api_key_env(self) -> str:
        return "IDEOGRAM_API_KEY"

    def _get_base_url(self) -> str:
        return "https://api.ideogram.ai/v1"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]

    def _get_supported_tasks(self) -> list[str]:
        return ["image"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_IDEOGRAM

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate Ideogram cost."""
        model = request.get("model", "ideogram_v2")
        costs = {
            "ideogram_v2": 0.08,
            "ideogram_v2_turbo": 0.04,
        }
        return costs.get(model, 0.08)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via Ideogram API."""
        if not self.api_key:
            raise RuntimeError("IDEOGRAM_API_KEY not configured")

        model = request.get("model", "ideogram_v2")
        url = f"{self.base_url}/ideogram-v2/generate" if model == "ideogram_v2" else f"{self.base_url}/ideogram-v2-turbo/generate"

        payload = {
            "prompt": request.get("prompt", ""),
            "aspect_ratio": self._get_aspect_ratio(request.get("aspect_ratio", "1:1")),
            "model": "V_2" if model == "ideogram_v2" else "V_2_TURBO",
            "magic_prompt": request.get("magic_prompt", "AUTO"),
            "num_images": request.get("count", 1),
        }

        headers = {
            "Api-Key": self.api_key,
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=120)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"Ideogram generation failed: {error}")

                result = await resp.json()
                data = result.get("data", [])
                urls = [item.get("url") for item in data if item.get("url")]

                return {
                    "success": True,
                    "data": {"urls": urls, "provider": "ideogram", "model": model},
                    "route": "cloud:ideogram"
                }

    def _get_aspect_ratio(self, aspect_ratio: str) -> str:
        """Convert aspect ratio to Ideogram format."""
        ratios = {
            "1:1": "ASPECT_1_1",
            "16:9": "ASPECT_16_9",
            "9:16": "ASPECT_9_16",
            "4:3": "ASPECT_4_3",
            "3:4": "ASPECT_3_4",
            "21:9": "ASPECT_21_9",
        }
        return ratios.get(aspect_ratio, "ASPECT_1_1")