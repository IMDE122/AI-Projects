"""Localhost Service Execution Route Handler.

Handles communication with local AI services running on localhost (Ollama, LM Studio, ComfyUI, etc.)
"""

from __future__ import annotations

import asyncio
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
class LocalServiceInfo:
    """Information about a local service."""
    name: str
    url: str
    type: str  # ollama, lm_studio, comfyui, custom
    available: bool = False
    models: list[str] = None
    version: str = ""
    last_check: float = 0

    def __post_init__(self):
        if self.models is None:
            self.models = []


class LocalhostServiceHandler(RouteHandler):
    """Handler for localhost AI services."""

    def __init__(self, config: dict):
        super().__init__(config)
        self.services: dict[str, LocalServiceInfo] = {}
        self.timeout = config.get("localhost_timeout", 10)
        self._session: Optional[aiohttp.ClientSession] = None

        # Default service configurations
        self.service_configs = {
            "ollama": {
                "url": config.get("ollama_url", "http://localhost:11434"),
                "health_endpoint": "/api/tags",
                "models_endpoint": "/api/tags",
                "generate_endpoint": "/api/generate",
            },
            "lm_studio": {
                "url": config.get("lm_studio_url", "http://localhost:1234"),
                "health_endpoint": "/v1/models",
                "models_endpoint": "/v1/models",
                "generate_endpoint": "/v1/completions",
            },
            "comfyui": {
                "url": config.get("comfyui_url", "http://localhost:8188"),
                "health_endpoint": "/system_stats",
                "models_endpoint": "/object_info/CheckpointLoaderSimple",
            },
        }

    async def _get_session(self) -> aiohttp.ClientSession:
        """Get or create HTTP session."""
        if self._session is None or self._session.closed:
            timeout = aiohttp.ClientTimeout(total=self.timeout)
            self._session = aiohttp.ClientSession(timeout=timeout)
        return self._session

    async def discover_services(self) -> dict[str, LocalServiceInfo]:
        """Discover available local services."""
        session = await self._get_session()

        for name, config in self.service_configs.items():
            service = LocalServiceInfo(name=name, url=config["url"], type=name)
            try:
                async with session.get(f"{config['url']}{config['health_endpoint']}", timeout=5) as resp:
                    if resp.status == 200:
                        service.available = True
                        service.last_check = time.time()

                        # Try to get models
                        try:
                            async with session.get(f"{config['url']}{config['models_endpoint']}", timeout=5) as mresp:
                                if mresp.status == 200:
                                    data = await mresp.json()
                                    if name == "ollama":
                                        service.models = [m["name"] for m in data.get("models", [])]
                                    elif name == "lm_studio":
                                        service.models = [m["id"] for m in data.get("data", [])]
                                    elif name == "comfyui":
                                        # ComfyUI model discovery is more complex
                                        service.models = ["comfyui_models"]
                        except Exception:
                            pass

                        logger.info(f"Discovered local service: {name} at {config['url']}")
            except Exception as e:
                logger.debug(f"Service {name} not available: {e}")
                service.available = False

            self.services[name] = service

        return self.services

    async def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if any localhost service is available."""
        await self.discover_services()

        available_services = [s for s in self.services.values() if s.available]
        if not available_services:
            return False, "No local AI services detected"

        # Check model compatibility
        compatible_services = []
        for service in available_services:
            if self._service_supports_model(service, context):
                compatible_services.append(service)

        if not compatible_services:
            return False, "No local services support the required model format"

        return True, f"Local services available: {', '.join(s.name for s in compatible_services)}"

    def _service_supports_model(self, service: LocalServiceInfo, context: RoutingContext) -> bool:
        """Check if a service supports the model format."""
        model_format = context.model_format

        if service.type == "ollama":
            # Ollama supports GGUF primarily
            return model_format in (ModelFormat.GGUF,)
        elif service.type == "lm_studio":
            # LM Studio supports GGUF, Safetensors
            return model_format in (ModelFormat.GGUF, ModelFormat.SAFETENSORS)
        elif service.type == "comfyui":
            # ComfyUI supports Safetensors, ComfyUI workflows
            return model_format in (ModelFormat.SAFETENSORS, ModelFormat.COMFYUI_WORKFLOW, ModelFormat.ONNX)

        return False

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score localhost service route."""
        available, reason = await self.check_availability(context)
        if not available:
            return RouteCandidate(
                route=ExecutionRoute.LOCALHOST_SERVICE,
                score=0,
                compatible=False,
                reason=reason
            )

        # Find best service for this model
        best_service = None
        best_score = 0

        for service in self.services.values():
            if not service.available:
                continue
            if not self._service_supports_model(service, context):
                continue

            score = self._score_service(service, context)
            if score > best_score:
                best_score = score
                best_service = service

        if not best_service:
            return RouteCandidate(
                route=ExecutionRoute.LOCALHOST_SERVICE,
                score=0,
                compatible=False,
                reason="No compatible local service found"
            )

        # Calculate overall score
        score = 70.0  # Base score for local service

        # Model already loaded bonus
        if context.model_id in best_service.models:
            score += 15

        # Service type bonuses
        if best_service.type == "comfyui" and context.task_type in ("video", "image"):
            score += 10  # ComfyUI is best for video/image
        elif best_service.type in ("ollama", "lm_studio") and context.task_type == "text":
            score += 10  # Good for text generation

        estimated_latency = self._estimate_latency(context.model_requirements, context.task_type, best_service.type)

        return RouteCandidate(
            route=ExecutionRoute.LOCALHOST_SERVICE,
            score=max(0, score),
            compatible=True,
            reason=f"Local service: {best_service.name} ({best_service.url})",
            estimated_latency_ms=estimated_latency,
            estimated_cost_usd=0.0,
            requires_network=False,
            model_format=context.model_format
        )

    def _score_service(self, service: LocalServiceInfo, context: RoutingContext) -> float:
        """Score a specific service."""
        score = 0

        # Prefer services with more models
        score += min(len(service.models) * 2, 20)

        # Prefer recently checked services
        if time.time() - service.last_check < 60:
            score += 5

        return score

    def _estimate_latency(self, requirements: ModelRequirements, task_type: str, service_type: str) -> int:
        """Estimate latency for local service."""
        base_latency = {
            "text": 500,
            "image": 3000,
            "video": 15000,
            "audio": 2000,
        }.get(task_type, 2000)

        # Service-specific multipliers
        multipliers = {
            "ollama": 1.0,
            "lm_studio": 1.2,
            "comfyui": 1.5,
        }

        scale = max(requirements.min_ram_mb / 4096, 0.5)
        return int(base_latency * scale * multipliers.get(service_type, 1.0))

    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute inference via localhost service."""
        await self.discover_services()

        # Find best service
        best_service = None
        for service in self.services.values():
            if service.available and self._service_supports_model(service, context):
                if best_service is None or self._score_service(service, context) > self._score_service(best_service, context):
                    best_service = service

        if not best_service:
            raise RuntimeError("No compatible local service available")

        session = await self._get_session()
        config = self.service_configs[best_service.type]

        try:
            if best_service.type == "ollama":
                return await self._execute_ollama(session, config, request, context)
            elif best_service.type == "lm_studio":
                return await self._execute_lm_studio(session, config, request, context)
            elif best_service.type == "comfyui":
                return await self._execute_comfyui(session, config, request, context)
        except Exception as e:
            raise RuntimeError(f"Local service {best_service.name} execution failed: {e}")

    async def _execute_ollama(self, session: aiohttp.ClientSession, config: dict, request: dict, context: RoutingContext) -> dict:
        """Execute via Ollama."""
        payload = {
            "model": context.model_id,
            "prompt": request.get("prompt", ""),
            "stream": False,
            "options": request.get("parameters", {})
        }

        async with session.post(
            f"{config['url']}{config['generate_endpoint']}",
            json=payload,
            timeout=aiohttp.ClientTimeout(total=300)
        ) as resp:
            if resp.status != 200:
                error = await resp.text()
                raise RuntimeError(f"Ollama error: {error}")

            result = await resp.json()
            return {
                "success": True,
                "data": result,
                "route": "localhost:ollama",
                "service": "ollama"
            }

    async def _execute_lm_studio(self, session: aiohttp.ClientSession, config: dict, request: dict, context: RoutingContext) -> dict:
        """Execute via LM Studio (OpenAI-compatible API)."""
        payload = {
            "model": context.model_id,
            "messages": [{"role": "user", "content": request.get("prompt", "")}],
            "temperature": request.get("parameters", {}).get("temperature", 0.7),
            "max_tokens": request.get("parameters", {}).get("max_tokens", 2048),
            "stream": False
        }

        async with session.post(
            f"{config['url']}{config['generate_endpoint']}",
            json=payload,
            timeout=aiohttp.ClientTimeout(total=300)
        ) as resp:
            if resp.status != 200:
                error = await resp.text()
                raise RuntimeError(f"LM Studio error: {error}")

            result = await resp.json()
            return {
                "success": True,
                "data": result,
                "route": "localhost:lm_studio",
                "service": "lm_studio"
            }

    async def _execute_comfyui(self, session: aiohttp.ClientSession, config: dict, request: dict, context: RoutingContext) -> dict:
        """Execute via ComfyUI."""
        # This would integrate with the existing ComfyUI tools
        # For now, return a coordination response
        return {
            "success": True,
            "data": {
                "execution_mode": "localhost_comfyui",
                "url": config["url"],
                "message": "Will execute via ComfyUI"
            },
            "route": "localhost:comfyui",
            "service": "comfyui",
            "requires_frontend_execution": True,
            "frontend_config": {
                "runtime": "comfyui",
                "url": config["url"],
                "model_id": context.model_id,
                "task_type": context.task_type,
                "inputs": request,
            }
        }

    async def close(self):
        """Close session."""
        if self._session and not self._session.closed:
            await self._session.close()