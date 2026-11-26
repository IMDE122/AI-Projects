"""Google Gemini Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudGeminiHandler(CloudProviderHandler):
    """Handler for Google Gemini cloud provider."""

    def _get_api_key_env(self) -> str:
        return "GEMINI_API_KEY"

    def _get_base_url(self) -> str:
        return "https://generativelanguage.googleapis.com/v1beta"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]

    def _get_supported_tasks(self) -> list[str]:
        return ["video", "image", "text"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_GEMINI

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate Gemini cost."""
        # Gemini pricing (approximate)
        if task_type == "video":
            duration = request.get("duration", 5)
            return duration * 0.15  # $0.15/second for Veo
        elif task_type == "image":
            return 0.04  # $0.04 per image
        return 0.01  # Text is very cheap

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via Gemini API."""
        if not self.api_key:
            raise RuntimeError("GEMINI_API_KEY not configured")

        task_type = context.task_type

        if task_type == "video":
            return await self._generate_video(request)
        elif task_type == "image":
            return await self._generate_image(request)
        else:
            return await self._generate_text(request)

    async def _generate_video(self, request: dict) -> dict:
        """Generate video using Gemini (Veo)."""
        # Gemini video generation via Veo model
        url = f"{self.base_url}/models/veo-3.1:predictLongRunning"

        payload = {
            "instances": [{
                "prompt": request.get("prompt", ""),
                "aspectRatio": request.get("aspect_ratio", "16:9"),
                "durationSeconds": request.get("duration", 8),
            }],
            "parameters": {
                "generateAudio": request.get("generate_audio", True),
            }
        }

        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self.api_key,
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"Gemini video submission failed: {error}")

                result = await resp.json()
                operation_name = result.get("name")

                if not operation_name:
                    raise RuntimeError(f"Gemini: No operation name in response: {result}")

                # Poll for completion
                return await self._poll_operation(session, operation_name, headers)

    async def _generate_image(self, request: dict) -> dict:
        """Generate image using Gemini (Imagen)."""
        url = f"{self.base_url}/models/imagen-3.0-generate-002:predict"

        payload = {
            "instances": [{
                "prompt": request.get("prompt", ""),
            }],
            "parameters": {
                "aspectRatio": request.get("aspect_ratio", "1:1"),
                "sampleCount": request.get("count", 1),
            }
        }

        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self.api_key,
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"Gemini image generation failed: {error}")

                result = await resp.json()
                predictions = result.get("predictions", [])

                urls = []
                for pred in predictions:
                    # Gemini returns base64 or URL
                    if "bytesBase64Encoded" in pred:
                        # Would need to upload to storage
                        urls.append(f"data:image/png;base64,{pred['bytesBase64Encoded']}")
                    elif "url" in pred:
                        urls.append(pred["url"])

                return {
                    "success": True,
                    "data": {"urls": urls, "provider": "gemini"},
                    "route": "cloud:gemini"
                }

    async def _generate_text(self, request: dict) -> dict:
        """Generate text using Gemini."""
        model = request.get("model", "gemini-1.5-pro")
        url = f"{self.base_url}/models/{model}:generateContent"

        payload = {
            "contents": [{
                "parts": [{"text": request.get("prompt", "")}]
            }],
            "generationConfig": {
                "temperature": request.get("parameters", {}).get("temperature", 0.7),
                "maxOutputTokens": request.get("parameters", {}).get("max_tokens", 2048),
            }
        }

        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self.api_key,
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"Gemini text generation failed: {error}")

                result = await resp.json()
                text = result.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")

                return {
                    "success": True,
                    "data": {"text": text, "provider": "gemini"},
                    "route": "cloud:gemini"
                }

    async def _poll_operation(self, session: aiohttp.ClientSession, operation_name: str, headers: dict) -> dict:
        """Poll long-running operation."""
        poll_url = f"{self.base_url}/{operation_name}"
        max_polls = 600  # 30 minutes max for video
        poll_interval = 5  # seconds

        for _ in range(max_polls):
            await asyncio.sleep(poll_interval)
            async with session.get(poll_url, headers=headers) as resp:
                if resp.status != 200:
                    continue
                result = await resp.json()

                if result.get("done"):
                    response = result.get("response", {})
                    videos = response.get("videos", [])
                    urls = [v.get("uri") or v.get("url") for v in videos if v.get("uri") or v.get("url")]

                    if urls:
                        return {
                            "success": True,
                            "data": {"url": urls[0], "provider": "gemini"},
                            "route": "cloud:gemini"
                        }

                    error = result.get("error", {})
                    raise RuntimeError(f"Gemini video generation failed: {error.get('message', 'Unknown error')}")

        raise RuntimeError("Gemini video generation timed out")


import asyncio