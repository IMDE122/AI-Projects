"""FreeLLMAPI Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudFreeLLMAPIHandler(CloudProviderHandler):
    """Handler for FreeLLMAPI cloud provider."""

    def _get_api_key_env(self) -> str:
        return "FREE_LLM_API_KEY"

    def _get_base_url(self) -> str:
        return "https://api.freellmapi.com/v1"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS, ModelFormat.GGUF]

    def _get_supported_tasks(self) -> list[str]:
        return ["text", "code", "chat"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_FREE_LLM

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate FreeLLMAPI cost (free tier)."""
        return 0.0  # Free tier

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via FreeLLMAPI."""
        if not self.api_key:
            raise RuntimeError("FREE_LLM_API_KEY not configured")

        # FreeLLMAPI provides OpenAI-compatible endpoint
        model = request.get("model", "claude-3.5-sonnet")
        url = f"{self.base_url}/chat/completions"

        payload = {
            "model": model,
            "messages": [
                {"role": "user", "content": request.get("prompt", "")}
            ],
            "temperature": request.get("parameters", {}).get("temperature", 0.7),
            "max_tokens": request.get("parameters", {}).get("max_tokens", 2048),
            "stream": False
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=120)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"FreeLLMAPI request failed: {error}")

                result = await resp.json()
                text = result.get("choices", [{}])[0].get("message", {}).get("content", "")

                return {
                    "success": True,
                    "data": {"text": text, "provider": "freellmapi", "model": model},
                    "route": "cloud:freellmapi"
                }