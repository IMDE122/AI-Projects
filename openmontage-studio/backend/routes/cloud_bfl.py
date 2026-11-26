"""BFL (Black Forest Labs) Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudBFLHandler(CloudProviderHandler):
    """Handler for BFL FLUX cloud provider."""

    def _get_api_key_env(self) -> str:
        return "BFL_API_KEY"

    def _get_base_url(self) -> str:
        return "https://api.bfl.ml/v1"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]

    def _get_supported_tasks(self) -> list[str]:
        return ["image"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_BFL

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate BFL cost."""
        model = request.get("model", "flux_1_1_pro")
        costs = {
            "flux_1_1_pro": 0.055,
            "flux_pro": 0.05,
            "flux_dev": 0.03,
            "flux_schnell": 0.01,
        }
        return costs.get(model, 0.05)

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via BFL API."""
        if not self.api_key:
            raise RuntimeError("BFL_API_KEY not configured")

        model = request.get("model", "flux_1_1_pro")
        url = f"{self.base_url}/flux-pro-1.1" if "1_1" in model else f"{self.base_url}/flux-pro"

        payload = {
            "prompt": request.get("prompt", ""),
            "aspect_ratio": request.get("aspect_ratio", "1:1"),
            "steps": request.get("steps", 28 if "dev" in model else 50),
            "guidance": request.get("guidance", 3.5),
            "seed": request.get("seed"),
        }

        headers = {
            "X-Key": self.api_key,
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            # Submit request
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"BFL submission failed: {error}")

                result = await resp.json()
                request_id = result.get("id")

                if not request_id:
                    raise RuntimeError(f"BFL: No request ID in response: {result}")

                # Poll for completion
                return await self._poll_for_result(session, request_id, headers)

    async def _poll_for_result(self, session: aiohttp.ClientSession, request_id: str, headers: dict) -> dict:
        """Poll for BFL result."""
        poll_url = f"{self.base_url}/get_result"
        max_polls = 120  # 2 minutes max
        poll_interval = 2  # seconds

        for _ in range(max_polls):
            await asyncio.sleep(poll_interval)
            async with session.get(f"{poll_url}?id={request_id}", headers=headers) as resp:
                if resp.status != 200:
                    continue
                result = await resp.json()

                status = result.get("status")
                if status == "Ready":
                    image_url = result.get("result", {}).get("sample")
                    return {
                        "success": True,
                        "data": {"urls": [image_url] if image_url else [], "provider": "bfl"},
                        "route": "cloud:bfl"
                    }
                elif status == "Error":
                    error = result.get("error", "Unknown error")
                    raise RuntimeError(f"BFL generation failed: {error}")

        raise RuntimeError("BFL generation timed out")


import asyncio