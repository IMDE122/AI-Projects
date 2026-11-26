"""Unit tests for ComfyUI Integration."""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch
import json

from backend.comfyui_integration import (
    ComfyUIClient,
    ComfyUIIntegration,
    ComfyUIJob,
    ComfyUIExecutionMode,
    WorkflowTemplate,
    WORKFLOW_PATCHES,
)


class TestComfyUIClient:
    """Test ComfyUI client functionality."""

    @pytest.fixture
    def client(self):
        """Create client instance."""
        return ComfyUIClient(server_url="http://localhost:8188")

    @pytest.mark.asyncio
    async def test_submit_workflow(self, client):
        """Test workflow submission."""
        with patch.object(client, '_get_session') as mock_session:
            mock_resp = AsyncMock()
            mock_resp.status = 200
            mock_resp.json = AsyncMock(return_value={"prompt_id": "test-prompt-123"})
            mock_session.return_value.__aenter__.return_value.post.return_value = mock_resp

            workflow = {"1": {"class_type": "KSampler", "inputs": {}}}
            prompt_id = await client.submit_workflow(workflow)

            assert prompt_id == "test-prompt-123"

    @pytest.mark.asyncio
    async def test_get_history(self, client):
        """Test getting execution history."""
        with patch.object(client, '_get_session') as mock_session:
            mock_resp = AsyncMock()
            mock_resp.status = 200
            mock_resp.json = AsyncMock(return_value={
                "test-prompt-123": {
                    "status": {"status_str": "success"},
                    "outputs": {}
                }
            })
            mock_session.return_value.__aenter__.return_value.get.return_value = mock_resp

            history = await client.get_history("test-prompt-123")
            assert history["status"]["status_str"] == "success"

    @pytest.mark.asyncio
    async def test_upload_image(self, client):
        """Test image upload."""
        with patch.object(client, '_get_session') as mock_session:
            mock_resp = AsyncMock()
            mock_resp.status = 200
            mock_resp.json = AsyncMock(return_value={"name": "uploaded_image.png"})
            mock_session.return_value.__aenter__.return_value.post.return_value = mock_resp

            # Create a temp image file
            import tempfile
            with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as f:
                f.write(b"fake image data")
                temp_path = f.name

            try:
                name = await client.upload_image(temp_path)
                assert name == "uploaded_image.png"
            finally:
                import os
                os.unlink(temp_path)

    @pytest.mark.asyncio
    async def test_list_models(self, client):
        """Test listing models."""
        with patch.object(client, '_get_session') as mock_session:
            mock_resp = AsyncMock()
            mock_resp.status = 200
            mock_resp.json = AsyncMock(return_value={
                "CheckpointLoaderSimple": {
                    "input": {"required": {"ckpt_name": [["model1.safetensors", "model2.safetensors"]]}}
                }
            })
            mock_session.return_value.__aenter__.return_value.get.return_value = mock_resp

            models = await client.list_models()
            assert "checkpoints" in models
            assert "model1.safetensors" in models["checkpoints"]


class TestComfyUIIntegration:
    """Test high-level ComfyUI integration."""

    @pytest.fixture
    def integration(self):
        """Create integration instance."""
        return ComfyUIIntegration(server_url="http://localhost:8188")

    def test_load_builtin_templates(self, integration):
        """Test built-in templates are loaded."""
        templates = integration.list_templates()
        assert len(templates) > 0

        # Check for expected templates
        template_ids = [t["id"] for t in templates]
        assert "wan22-t2v" in template_ids
        assert "wan22-i2v" in template_ids
        assert "sdxl-t2i" in template_ids
        assert "flux-t2i" in template_ids

    def test_get_template(self, integration):
        """Test getting specific template."""
        template = integration.get_template("wan22-t2v")
        assert template is not None
        assert template.id == "wan22-t2v"
        assert "WAN" in template.name
        assert len(template.required_models) > 0

    def test_patch_workflow(self, integration):
        """Test workflow parameter patching."""
        workflow = {
            "1": {"inputs": {"seed": 0}},
            "2": {"inputs": {"text": "original"}},
        }

        parameters = {
            "1": {"seed": 42},
            "2": {"text": "patched"},
        }

        patched = integration._patch_workflow(workflow, parameters)

        assert patched["1"]["inputs"]["seed"] == 42
        assert patched["2"]["inputs"]["text"] == "patched"
        # Original unchanged
        assert workflow["1"]["inputs"]["seed"] == 0

    def test_patch_reference_image(self, integration):
        """Test reference image patching."""
        workflow = {
            "1": {"class_type": "LoadImage", "inputs": {"image": "original.png"}},
            "2": {"class_type": "KSampler", "inputs": {}},
        }

        patched = integration._patch_reference_image(workflow, "uploaded_image.png")

        assert patched["1"]["inputs"]["image"] == "uploaded_image.png"

    @pytest.mark.asyncio
    async def test_execute_template_not_found(self, integration):
        """Test executing non-existent template."""
        result = await integration.execute_template("non-existent")
        assert not result["success"]
        assert "not found" in result["error"].lower()


class TestWorkflowTemplates:
    """Test workflow template definitions."""

    def test_wan22_t2v_template(self):
        """Test WAN 2.2 T2V template structure."""
        template = WorkflowTemplate(
            id="wan22-t2v",
            name="WAN 2.2 Text-to-Video",
            category="video",
            required_models=[
                "wan2.2_t2v_high_noise_14B_fp8_scaled.safetensors",
                "wan2.2_t2v_low_noise_14B_fp8_scaled.safetensors",
                "wan_2.1_vae.safetensors",
            ],
            output_nodes=["16"],
        )

        assert template.category == "video"
        assert len(template.required_models) == 3
        assert "16" in template.output_nodes

    def test_wan22_i2v_template(self):
        """Test WAN 2.2 I2V template structure."""
        template = WorkflowTemplate(
            id="wan22-i2v",
            name="WAN 2.2 Image-to-Video",
            category="video",
            output_nodes=["108"],
        )

        assert "108" in template.output_nodes

    def test_sdxl_template(self):
        """Test SDXL template structure."""
        template = WorkflowTemplate(
            id="sdxl-t2i",
            name="SDXL Text-to-Image",
            category="image",
            output_nodes=["SaveImage"],
        )

        assert template.category == "image"
        assert "SaveImage" in template.output_nodes


class TestWorkflowPatches:
    """Test predefined workflow patches."""

    def test_wan22_t2v_patches(self):
        """Test WAN 2.2 T2V patch structure."""
        patches = WORKFLOW_PATCHES["wan22-t2v"]

        assert "prompt" in patches
        assert "2" in patches["prompt"]
        assert "text" in patches["prompt"]["2"]

        assert "dimensions" in patches
        assert "11" in patches["dimensions"]

        assert "seed" in patches
        assert "12" in patches["seed"]

        assert "output" in patches
        assert "16" in patches["output"]

    def test_wan22_i2v_patches(self):
        """Test WAN 2.2 I2V patch structure."""
        patches = WORKFLOW_PATCHES["wan22-i2v"]

        assert "prompt" in patches
        assert "93" in patches["prompt"]

        assert "image" in patches
        assert "97" in patches["image"]

        assert "dimensions" in patches
        assert "98" in patches["dimensions"]

        assert "seed" in patches
        assert "86" in patches["seed"]

        assert "output" in patches
        assert "108" in patches["output"]


class TestComfyUIJob:
    """Test ComfyUI job tracking."""

    def test_job_creation(self):
        """Test job creation."""
        job = ComfyUIJob(
            id="test-job-1",
            workflow_id="wan22-t2v",
            prompt_id="prompt-123",
        )

        assert job.id == "test-job-1"
        assert job.workflow_id == "wan22-t2v"
        assert job.prompt_id == "prompt-123"
        assert job.status == "pending"
        assert job.progress == 0.0

    def test_job_completion(self):
        """Test job completion tracking."""
        job = ComfyUIJob(
            id="test-job-2",
            workflow_id="sdxl-t2i",
        )

        job.status = "running"
        job.started_at = "2024-01-01T00:00:00"

        job.status = "completed"
        job.completed_at = "2024-01-01T00:01:00"
        job.progress = 100.0
        job.outputs = [{"local_path": "/tmp/output.png"}]

        assert job.status == "completed"
        assert job.progress == 100.0
        assert len(job.outputs) == 1


if __name__ == "__main__":
    pytest.main([__file__, "-v"])