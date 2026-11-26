"""OpenAI Cloud Provider Handler."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp

from .cloud_base import CloudProviderHandler
from ..adaptive_router import ExecutionRoute, ModelFormat, RoutingContext

logger = logging.getLogger(__name__)


class CloudOpenAIHandler(CloudProviderHandler):
    """Handler for OpenAI cloud provider."""

    def _get_api_key_env(self) -> str:
        return "OPENAI_API_KEY"

    def _get_base_url(self) -> str:
        return "https://api.openai.com/v1"

    def _get_supported_formats(self) -> list[ModelFormat]:
        return [ModelFormat.SAFETENSORS]

    def _get_supported_tasks(self) -> list[str]:
        return ["image", "audio", "text"]

    def _get_route_enum(self) -> ExecutionRoute:
        return ExecutionRoute.CLOUD_OPENAI

    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate OpenAI cost."""
        if task_type == "image":
            quality = request.get("quality", "standard")
            count = request.get("count", 1)
            if quality == "hd":
                return count * 0.08
            return count * 0.04
        elif task_type == "audio":
            return 0.015  # TTS per 1K chars
        return 0.01  # Text

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via OpenAI API."""
        if not self.api_key:
            raise RuntimeError("OPENAI_API_KEY not configured")

        task_type = context.task_type

        if task_type == "image":
            return await self._generate_image(request)
        elif task_type == "audio":
            return await self._generate_audio(request)
        else:
            return await self._generate_text(request)

    async def _generate_image(self, request: dict) -> dict:
        """Generate image using DALL-E or GPT Image."""
        model = request.get("model", "gpt-image-1")
        url = f"{self.base_url}/images/generations"

        payload = {
            "model": model,
            "prompt": request.get("prompt", ""),
            "n": request.get("count", 1),
            "size": self._get_size(request.get("aspect_ratio", "1:1"), request.get("quality", "standard")),
            "quality": request.get("quality", "standard"),
            "response_format": "url"
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=120)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"OpenAI image generation failed: {error}")

                result = await resp.json()
                urls = [item.get("url") for item in result.get("data", []) if item.get("url")]

                return {
                    "success": True,
                    "data": {"urls": urls, "provider": "openai", "model": model},
                    "route": "cloud:openai"
                }

    def _get_size(self, aspect_ratio: str, quality: str) -> str:
        """Convert aspect ratio to OpenAI size."""
        sizes = {
            "1:1": "1024x1024",
            "16:9": "1792x1024",
            "9:16": "1024x1792",
            "4:3": "1024x768",
            "3:4": "768x1024",
        }
        return sizes.get(aspect_ratio, "1024x1024")

    async def _generate_audio(self, request: dict) -> dict:
        """Generate audio using OpenAI TTS."""
        url = f"{self.base_url}/audio/speech"

        payload = {
            "model": request.get("model", "tts-1"),
            "input": request.get("prompt", ""),
            "voice": request.get("voice", "alloy"),
            "response_format": request.get("format", "mp3"),
            "speed": request.get("speed", 1.0),
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=60)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"OpenAI TTS failed: {error}")

                # Return audio data
                audio_data = await resp.read()
                # In real implementation, would save to file and return URL
                return {
                    "success": True,
                    "data": {"audio_data": audio_data, "provider": "openai", "format": request.get("format", "mp3")},
                    "route": "cloud:openai"
                }

    async def _generate_text(self, request: dict) -> dict:
        """Generate text using OpenAI."""
        model = request.get("model", "gpt-4o")
        url = f"{self.base_url}/chat/completions"

        payload = {
            "model": model,
            "messages": [{"role": "user", "content": request.get("prompt", "")}],
            "temperature": request.get("parameters", {}).get("temperature", 0.7),
            "max_tokens": request.get("parameters", {}).get("max_tokens", 2048),
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=120)) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    raise RuntimeError(f"OpenAI text generation failed: {error}")

                result = await resp.json()
                text = result.get("choices", [{}])[0].get("message", {}).get("content", "")

                return {
                    "success": True,
                    "data": {"text": text, "provider": "openai", "model": model},
                    "route": "cloud:openai"
                }