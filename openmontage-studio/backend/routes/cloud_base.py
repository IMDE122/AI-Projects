"""Base Cloud Provider Handler."""

from __future__ import annotations

import logging
from abc import ABC, abstractmethod
from typing import Any

from ..adaptive_router import (
    ExecutionRoute,
    ModelFormat,
    ModelRequirements,
    RouteCandidate,
    RouteHandler,
    RoutingContext,
)

logger = logging.getLogger(__name__)


class CloudProviderHandler(RouteHandler, ABC):
    """Base class for cloud provider handlers."""

    def __init__(self, config: dict):
        super().__init__(config)
        self.api_key_env = self._get_api_key_env()
        self.api_key = config.get(self.api_key_env.lower(), "")
        self.base_url = self._get_base_url()
        self.timeout = config.get("cloud_timeout", 300)
        self.rate_limit = config.get("cloud_rate_limit", 60)  # requests per minute

    @abstractmethod
    def _get_api_key_env(self) -> str:
        """Get the environment variable name for the API key."""
        pass

    @abstractmethod
    def _get_base_url(self) -> str:
        """Get the base URL for the provider API."""
        pass

    @abstractmethod
    def _get_supported_formats(self) -> list[ModelFormat]:
        """Get supported model formats."""
        pass

    @abstractmethod
    def _get_supported_tasks(self) -> list[str]:
        """Get supported task types."""
        pass

    @abstractmethod
    def _estimate_cost(self, requirements: ModelRequirements, task_type: str, request: dict) -> float:
        """Estimate cost in USD."""
        pass

    async def check_availability(self, context: RoutingContext) -> tuple[bool, str]:
        """Check if cloud provider is available."""
        if not self.api_key:
            return False, f"API key not configured ({self.api_key_env})"

        if context.model_format not in self._get_supported_formats():
            return False, f"Model format {context.model_format} not supported"

        if context.task_type not in self._get_supported_tasks():
            return False, f"Task type {context.task_type} not supported"

        return True, f"Cloud provider available ({self.__class__.__name__})"

    async def score(self, context: RoutingContext) -> RouteCandidate:
        """Score cloud provider route."""
        available, reason = await self.check_availability(context)
        if not available:
            return RouteCandidate(
                route=self._get_route_enum(),
                score=0,
                compatible=False,
                reason=reason
            )

        # Base score for cloud (lower than local)
        score = 50.0

        # Task suitability
        if context.task_type in self._get_supported_tasks():
            score += 10

        # Model availability (would check against provider's model list)
        score += 5

        # Cost penalty (higher cost = lower score)
        estimated_cost = self._estimate_cost(context.model_requirements, context.task_type, {})
        if estimated_cost > 1.0:
            score -= 10
        elif estimated_cost > 0.5:
            score -= 5

        # Network requirement penalty
        score -= 5

        estimated_latency = self._estimate_latency(context.model_requirements, context.task_type)

        return RouteCandidate(
            route=self._get_route_enum(),
            score=max(0, score),
            compatible=True,
            reason=f"Cloud provider with API key configured",
            estimated_latency_ms=estimated_latency,
            estimated_cost_usd=estimated_cost,
            requires_network=True,
            model_format=context.model_format
        )

    def _estimate_latency(self, requirements: ModelRequirements, task_type: str) -> int:
        """Estimate cloud API latency."""
        # Cloud APIs typically have consistent latency
        base_latency = {
            "text": 2000,
            "image": 5000,
            "video": 30000,
            "audio": 3000,
        }.get(task_type, 5000)

        # Add network overhead
        return base_latency + 2000

    @abstractmethod
    def _get_route_enum(self) -> ExecutionRoute:
        """Get the ExecutionRoute enum for this provider."""
        pass

    @abstractmethod
    async def execute(self, request: dict, context: RoutingContext) -> dict:
        """Execute request via cloud provider API."""
        pass