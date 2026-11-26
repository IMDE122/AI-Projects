"""Unit tests for Model Library."""

import pytest
import tempfile
import os
from pathlib import Path

from backend.model_library import (
    ModelLibrary,
    ModelMetadata,
    ModelSource,
    ModelFormat,
    ModelStatus,
    ModelTask,
)


class TestModelLibrary:
    """Test model library functionality."""

    @pytest.fixture
    def temp_db(self):
        """Create temporary database."""
        with tempfile.NamedTemporaryFile(suffix='.db', delete=False) as f:
            db_path = f.name
        yield db_path
        os.unlink(db_path)

    @pytest.fixture
    def library(self, temp_db):
        """Create model library instance."""
        return ModelLibrary(db_path=temp_db)

    def test_add_model(self, library):
        """Test adding a model."""
        model = ModelMetadata(
            id="test-model-1",
            name="Test Model",
            source=ModelSource.LOCAL,
            format=ModelFormat.GGUF,
            architecture="llama",
            quantization="Q4_K_M",
            parameter_count="7B",
            min_vram_mb=2048,
            min_ram_mb=4096,
            tasks=[ModelTask.TEXT_GENERATION],
        )

        assert library.add_model(model)
        retrieved = library.get_model("test-model-1")
        assert retrieved is not None
        assert retrieved.name == "Test Model"
        assert retrieved.format == ModelFormat.GGUF

    def test_list_models_with_filters(self, library):
        """Test listing models with filters."""
        # Add models of different sources
        local_model = ModelMetadata(
            id="local-1",
            name="Local Model",
            source=ModelSource.LOCAL,
            format=ModelFormat.GGUF,
            tasks=[ModelTask.TEXT_GENERATION],
        )
        cloud_model = ModelMetadata(
            id="cloud-1",
            name="Cloud Model",
            source=ModelSource.CLOUD,
            provider="fal",
            format=ModelFormat.SAFETENSORS,
            tasks=[ModelTask.TEXT_TO_IMAGE],
        )

        library.add_model(local_model)
        library.add_model(cloud_model)

        # Filter by source
        local_models = library.list_models(source=ModelSource.LOCAL)
        assert len(local_models) == 1
        assert local_models[0].source == ModelSource.LOCAL

        cloud_models = library.list_models(source=ModelSource.CLOUD)
        assert len(cloud_models) == 1
        assert cloud_models[0].source == ModelSource.CLOUD

        # Filter by task
        text_models = library.list_models(task=ModelTask.TEXT_GENERATION)
        assert len(text_models) == 1
        assert text_models[0].id == "local-1"

    def test_update_model(self, library):
        """Test updating a model."""
        model = ModelMetadata(
            id="update-test",
            name="Original Name",
            source=ModelSource.LOCAL,
            format=ModelFormat.GGUF,
        )
        library.add_model(model)

        # Update
        model.name = "Updated Name"
        model.description = "New description"
        assert library.update_model(model)

        retrieved = library.get_model("update-test")
        assert retrieved.name == "Updated Name"
        assert retrieved.description == "New description"

    def test_delete_model_safeguards(self, library):
        """Test model deletion safeguards."""
        # Add a local model
        model = ModelMetadata(
            id="delete-test",
            name="Delete Me",
            source=ModelSource.LOCAL,
            format=ModelFormat.GGUF,
            local_path="/tmp/test.gguf",
        )
        library.add_model(model)

        # Should fail without remove_file=True (file doesn't exist but safeguard checks)
        # Actually the safeguard is for built-in models
        builtin_model = ModelMetadata(
            id="builtin-test",
            name="Builtin",
            source=ModelSource.BUILTIN,
            format=ModelFormat.GGUF,
        )
        library.add_model(builtin_model)

        # Should not delete built-in
        assert not library.delete_model("builtin-test")
        assert library.get_model("builtin-test") is not None

        # Should delete local
        assert library.delete_model("delete-test", remove_file=True)
        assert library.get_model("delete-test") is None

    def test_search(self, library):
        """Test model search."""
        models = [
            ModelMetadata(id="1", name="Llama 3.2 3B", source=ModelSource.LOCAL, format=ModelFormat.GGUF, architecture="llama", description="Fast llama model", tags=["chat", "fast"]),
            ModelMetadata(id="2", name="Mistral 7B", source=ModelSource.LOCAL, format=ModelFormat.GGUF, architecture="mistral", description="Strong reasoning", tags=["coding", "reasoning"]),
            ModelMetadata(id="3", name="FLUX Pro", source=ModelSource.CLOUD, provider="fal", format=ModelFormat.SAFETENSORS, architecture="flux", description="Image generation", tags=["image", "flux"]),
        ]

        for m in models:
            library.add_model(m)

        # Search by name
        results = library.search("llama")
        assert len(results) == 1
        assert results[0].id == "1"

        # Search by tag
        results = library.search("coding")
        assert len(results) == 1
        assert results[0].id == "2"

        # Search by description
        results = library.search("image")
        assert len(results) == 1
        assert results[0].id == "3"

    def test_get_compatibility(self, library):
        """Test compatibility checking."""
        model = ModelMetadata(
            id="compat-test",
            name="Test Model",
            source=ModelSource.LOCAL,
            format=ModelFormat.GGUF,
            min_vram_mb=4096,
            min_ram_mb=8192,
            required_gpu=False,
            supported_runtimes=["llama.cpp"],
        )
        library.add_model(model)

        from backend.adaptive_router import DeviceCapabilities, DeviceCategory

        # Compatible device
        device = DeviceCapabilities(
            category=DeviceCategory.DESKTOP_LINUX,
            available_memory_mb=16384,
            gpu_vram_mb=8192,
        )

        compat = library.get_compatibility("compat-test", device)
        assert compat["compatible"]
        assert len(compat["issues"]) == 0

        # Incompatible device (low RAM)
        device_low = DeviceCapabilities(
            category=DeviceCategory.DESKTOP_LINUX,
            available_memory_mb=4096,
            gpu_vram_mb=8192,
        )

        compat = library.get_compatibility("compat-test", device_low)
        assert not compat["compatible"]
        assert any("RAM" in issue for issue in compat["issues"])

    def test_stats(self, library):
        """Test library statistics."""
        library.add_model(ModelMetadata(
            id="stat-1", name="Local", source=ModelSource.LOCAL, format=ModelFormat.GGUF,
            size_bytes=2*1024*1024*1024,
        ))
        library.add_model(ModelMetadata(
            id="stat-2", name="Cloud", source=ModelSource.CLOUD, provider="fal", format=ModelFormat.SAFETENSORS,
        ))

        stats = library.get_stats()
        assert stats["total_models"] == 2
        assert stats["by_source"]["local"] == 1
        assert stats["by_source"]["cloud"] == 1
        assert stats["by_provider"]["fal"] == 1


if __name__ == "__main__":
    pytest.main([__file__, "-v"])