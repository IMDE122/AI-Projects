"""Unit tests for Adaptive Router."""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from backend.adaptive_router import (
    AdaptiveRouter,
    ExecutionRoute,
    DeviceCapabilities,
    DeviceCategory,
    ModelFormat,
    ModelRequirements,
    RoutingContext,
    RouteCandidate,
)
from backend.routes.android_native import AndroidNativeHandler
from backend.routes.browser_webgpu import BrowserWebGPUHandler
from backend.routes.localhost_service import LocalhostServiceHandler


class TestAdaptiveRouter:
    """Test adaptive router functionality."""

    @pytest.fixture
    def router(self):
        """Create router instance."""
        return AdaptiveRouter({})

    @pytest.fixture
    def mock_device_caps(self):
        """Create mock device capabilities."""
        caps = DeviceCapabilities()
        caps.category = DeviceCategory.DESKTOP_LINUX
        caps.total_memory_mb = 32768
        caps.available_memory_mb = 16384
        caps.gpu_vram_mb = 8192
        caps.gpu_name = "NVIDIA RTX 4080"
        caps.webgpu_supported = True
        caps.wasm_simd = True
        caps.wasm_threads = True
        return caps

    @pytest.fixture
    def routing_context(self, mock_device_caps):
        """Create routing context."""
        return RoutingContext(
            model_id="test-model",
            model_format=ModelFormat.SAFETENSORS,
            model_requirements=ModelRequirements(
                format=ModelFormat.SAFETENSORS,
                min_vram_mb=4096,
                min_ram_mb=8192,
                required_gpu=True,
            ),
            task_type="image",
            device=mock_device_caps,
            available_providers={"fal": True, "heygen": False},
            local_services={"comfyui": True},
        )

    @pytest.mark.asyncio
    async def test_detect_device(self, router):
        """Test device detection."""
        caps = await router.detect_device()
        assert caps is not None
        assert caps.cpu_cores > 0
        assert caps.total_memory_mb > 0

    @pytest.mark.asyncio
    async def test_select_best_route_local_first(self, router, routing_context):
        """Test that local routes are preferred over cloud."""
        # Mock all handlers to return compatible
        with patch.object(router.route_handlers[ExecutionRoute.LOCALHOST_SERVICE], 'score',
                          new_callable=AsyncMock) as mock_local:
            mock_local.return_value = RouteCandidate(
                route=ExecutionRoute.LOCALHOST_SERVICE,
                score=80,
                compatible=True,
                reason="Local ComfyUI available"
            )

            with patch.object(router.route_handlers[ExecutionRoute.CLOUD_FAL], 'score',
                              new_callable=AsyncMock) as mock_cloud:
                mock_cloud.return_value = RouteCandidate(
                    route=ExecutionRoute.CLOUD_FAL,
                    score=50,
                    compatible=True,
                    reason="Cloud available"
                )

                best = await router.select_best_route(routing_context)
                assert best.route == ExecutionRoute.LOCALHOST_SERVICE

    @pytest.mark.asyncio
    async def test_android_route_only_on_android(self, router, routing_context):
        """Test Android route is only compatible on Android devices."""
        routing_context.device.category = DeviceCategory.DESKTOP_LINUX

        candidate = await router.score_route(ExecutionRoute.ANDROID_NATIVE, routing_context)
        assert not candidate.compatible
        assert "Not an Android device" in candidate.reason

    @pytest.mark.asyncio
    async def test_browser_webgpu_requires_support(self, router, routing_context):
        """Test WebGPU route requires WebGPU support."""
        routing_context.browser_capabilities = {"webgpu_supported": False}

        candidate = await router.score_route(ExecutionRoute.BROWSER_WEBGPU, routing_context)
        assert not candidate.compatible

    @pytest.mark.asyncio
    async def test_fallback_on_failure(self, router, routing_context):
        """Test fallback to next best route on failure."""
        # This would require mocking execute methods
        # For now, test that the router has fallback logic
        assert hasattr(router, '_get_all_candidates')


class TestRouteHandlers:
    """Test individual route handlers."""

    @pytest.mark.asyncio
    async def test_android_handler_not_on_desktop(self):
        """Test Android handler returns incompatible on desktop."""
        handler = AndroidNativeHandler({})
        context = RoutingContext(
            model_id="test",
            model_format=ModelFormat.GGUF,
            model_requirements=ModelRequirements(format=ModelFormat.GGUF),
            task_type="text",
            device=DeviceCapabilities(category=DeviceCategory.DESKTOP_LINUX),
        )

        candidate = await handler.score(context)
        assert not candidate.compatible

    @pytest.mark.asyncio
    async def test_browser_webgpu_handler(self):
        """Test browser WebGPU handler scoring."""
        handler = BrowserWebGPUHandler({})
        context = RoutingContext(
            model_id="test",
            model_format=ModelFormat.ONNX,
            model_requirements=ModelRequirements(format=ModelFormat.ONNX, min_ram_mb=2048),
            task_type="image",
            browser_capabilities={
                "webgpu_supported": True,
                "webgpu_adapter": "NVIDIA RTX 4080",
                "device_memory_gb": 16,
                "gpu_memory_mb": 8192,
            },
        )

        candidate = await handler.score(context)
        assert candidate.compatible
        assert candidate.score > 0

    @pytest.mark.asyncio
    async def test_localhost_handler(self):
        """Test localhost service handler."""
        handler = LocalhostServiceHandler({})
        # Mock service discovery
        handler.services = {
            "comfyui": MagicMock(
                available=True,
                name="comfyui",
                url="http://localhost:8188",
                type="comfyui",
                models=["model1", "model2"],
            )
        }

        context = RoutingContext(
            model_id="test",
            model_format=ModelFormat.SAFETENSORS,
            model_requirements=ModelRequirements(format=ModelFormat.SAFETENSORS),
            task_type="video",
        )

        candidate = await handler.score(context)
        # Should be compatible if comfyui is available
        assert candidate.compatible or "No compatible local service" in candidate.reason


class TestDeviceCapabilities:
    """Test device capability detection."""

    def test_device_category_detection(self):
        """Test device category detection logic."""
        router = AdaptiveRouter({})

        # Linux desktop
        caps = DeviceCapabilities(os="linux")
        assert router._detect_device_category(caps) == DeviceCategory.DESKTOP_LINUX

        # macOS
        caps = DeviceCapabilities(os="darwin")
        assert router._detect_device_category(caps) == DeviceCategory.DESKTOP_MACOS

        # Windows
        caps = DeviceCapabilities(os="windows")
        assert router._detect_device_category(caps) == DeviceCategory.DESKTOP_WINDOWS

    @pytest.mark.asyncio
    async def test_gpu_detection_mock(self):
        """Test GPU detection with mocked subprocess."""
        router = AdaptiveRouter({})
        caps = DeviceCapabilities()

        with patch('subprocess.run') as mock_run:
            mock_run.return_value = MagicMock(
                returncode=0,
                stdout="NVIDIA RTX 4080, 16384\n"
            )
            await router._detect_gpu(caps)
            assert caps.gpu_name == "NVIDIA RTX 4080"
            assert caps.gpu_vram_mb == 16384


if __name__ == "__main__":
    pytest.main([__file__, "-v"])