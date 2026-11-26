"""Enhanced ComfyUI Integration for IMDE AI Studio.

Provides workflow execution, queue management, real-time progress tracking,
and output retrieval with WebSocket support.
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from pathlib import Path
from typing import Any, Callable, Optional

import aiohttp
import websockets

from .job_persistence import JobPersistence, JobQueue, JobType, JobStatus
from .model_library import ModelLibrary, ModelMetadata, ModelFormat

logger = logging.getLogger(__name__)


class ComfyUIExecutionMode(str, Enum):
    """ComfyUI execution modes."""
    SYNC = "sync"           # Wait for completion
    ASYNC = "async"         # Return immediately, poll for status
    WEBSOCKET = "websocket" # Real-time progress via WebSocket


@dataclass
class WorkflowTemplate:
    """Predefined workflow template."""
    id: str
    name: str
    description: str
    category: str
    workflow_json: dict
    required_models: list[str] = field(default_factory=list)
    output_nodes: list[str] = field(default_factory=list)
    parameters: dict = field(default_factory=dict)
    estimated_vram_mb: int = 8192
    estimated_duration_sec: int = 60


@dataclass
class ComfyUIJob:
    """ComfyUI job tracking."""
    id: str
    workflow_id: str
    prompt_id: str = ""
    status: str = "pending"
    progress: float = 0.0
    current_node: str = ""
    current_step: int = 0
    total_steps: int = 0
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    outputs: list[dict] = field(default_factory=list)
    error: Optional[str] = None
    metadata: dict = field(default_factory=dict)


class ComfyUIClient:
    """Enhanced ComfyUI client with WebSocket support."""

    def __init__(
        self,
        server_url: str = "http://localhost:8188",
        video_server_url: str = "http://localhost:8188",
        timeout: int = 3600,
    ):
        self.server_url = server_url.rstrip("/")
        self.video_server_url = video_server_url.rstrip("/")
        self.timeout = timeout
        self.client_id = str(uuid.uuid4())
        self._session: Optional[aiohttp.ClientSession] = None
        self._ws: Optional[websockets.WebSocketClientProtocol] = None
        self._progress_callbacks: dict[str, Callable] = {}

    async def _get_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            timeout = aiohttp.ClientTimeout(total=self.timeout)
            self._session = aiohttp.ClientSession(timeout=timeout)
        return self._session

    async def connect_websocket(self, on_progress: Optional[Callable] = None) -> bool:
        """Connect to ComfyUI WebSocket for real-time updates."""
        ws_url = self.server_url.replace("http://", "ws://").replace("https://", "wss://")
        ws_url = f"{ws_url}/ws?clientId={self.client_id}"

        try:
            self._ws = await websockets.connect(ws_url)

            # Listen for messages
            asyncio.create_task(self._websocket_listener(on_progress))
            logger.info(f"Connected to ComfyUI WebSocket: {ws_url}")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to ComfyUI WebSocket: {e}")
            return False

    async def _websocket_listener(self, on_progress: Optional[Callable] = None):
        """Listen for WebSocket messages."""
        if not self._ws:
            return

        try:
            async for message in self._ws:
                try:
                    data = json.loads(message)
                    msg_type = data.get("type")

                    if msg_type == "progress":
                        await self._handle_progress(data.get("data", {}), on_progress)
                    elif msg_type == "executing":
                        await self._handle_executing(data.get("data", {}))
                    elif msg_type == "execution_error":
                        await self._handle_error(data.get("data", {}))
                except Exception as e:
                    logger.error(f"Error processing WebSocket message: {e}")
        except websockets.exceptions.ConnectionClosed:
            logger.info("ComfyUI WebSocket connection closed")
        except Exception as e:
            logger.error(f"WebSocket listener error: {e}")

    async def _handle_progress(self, data: dict, callback: Optional[Callable]):
        """Handle progress updates."""
        prompt_id = data.get("prompt_id")
        value = data.get("value", 0)
        max_value = data.get("max", 1)
        node = data.get("node", "")

        if prompt_id and callback:
            progress = (value / max_value) * 100 if max_value > 0 else 0
            await callback(prompt_id, {
                "progress": progress,
                "node": node,
                "step": value,
                "total_steps": max_value,
            })

    async def _handle_executing(self, data: dict):
        """Handle executing node updates."""
        prompt_id = data.get("prompt_id")
        node = data.get("node")
        if node is None:
            # Execution completed
            logger.info(f"ComfyUI execution completed: {prompt_id}")

    async def _handle_error(self, data: dict):
        """Handle execution errors."""
        prompt_id = data.get("prompt_id")
        error = data.get("error", "Unknown error")
        logger.error(f"ComfyUI execution error for {prompt_id}: {error}")

    async def submit_workflow(
        self,
        workflow: dict,
        client_id: Optional[str] = None,
    ) -> str:
        """Submit workflow for execution."""
        session = await self._get_session()

        payload = {
            "prompt": workflow,
            "client_id": client_id or self.client_id,
        }

        async with session.post(
            f"{self.server_url}/prompt",
            json=payload,
        ) as resp:
            if resp.status != 200:
                error = await resp.text()
                raise RuntimeError(f"Workflow submission failed: {error}")

            result = await resp.json()
            prompt_id = result.get("prompt_id")
            if not prompt_id:
                raise RuntimeError(f"No prompt_id in response: {result}")

            logger.info(f"Submitted workflow, prompt_id: {prompt_id}")
            return prompt_id

    async def get_history(self, prompt_id: str) -> dict:
        """Get execution history for a prompt."""
        session = await self._get_session()

        async with session.get(
            f"{self.server_url}/history/{prompt_id}",
        ) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Failed to get history: {resp.status}")

            history = await resp.json()
            return history.get(prompt_id, {})

    async def wait_for_completion(
        self,
        prompt_id: str,
        timeout: int = 3600,
        poll_interval: int = 2,
        on_progress: Optional[Callable] = None,
    ) -> dict:
        """Wait for workflow completion with optional progress callback."""
        deadline = time.time() + timeout

        while time.time() < deadline:
            history = await self.get_history(prompt_id)
            if not history:
                await asyncio.sleep(poll_interval)
                continue

            status = history.get("status", {})
            status_str = status.get("status_str", "unknown")

            if status_str == "success":
                return history
            elif status_str == "error":
                messages = status.get("messages", [])
                error_msg = "Execution failed"
                for msg in messages:
                    if isinstance(msg, (list, tuple)) and len(msg) >= 2:
                        if msg[0] == "execution_error":
                            error_msg = str(msg[1])
                            break
                raise RuntimeError(f"Execution failed: {error_msg}")

            # Check for progress updates
            if on_progress:
                outputs = history.get("outputs", {})
                # Estimate progress from outputs
                await on_progress(prompt_id, {"status": status_str})

            await asyncio.sleep(poll_interval)

        raise TimeoutError(f"Workflow {prompt_id} did not complete within {timeout}s")

    async def download_output(
        self,
        filename: str,
        subfolder: str = "",
        folder_type: str = "output",
        destination: Optional[Path] = None,
    ) -> Path:
        """Download generated output file."""
        session = await self._get_session()

        params = {"filename": filename}
        if subfolder:
            params["subfolder"] = subfolder
        params["type"] = folder_type

        async with session.get(
            f"{self.server_url}/view",
            params=params,
        ) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Download failed: {resp.status}")

            content = await resp.read()

            if destination:
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_bytes(content)
                return destination
            else:
                temp_path = Path(f"/tmp/comfyui_{filename}")
                temp_path.write_bytes(content)
                return temp_path

    async def upload_image(self, image_path: Path, filename: Optional[str] = None) -> str:
        """Upload image for image-to-video/image-to-image workflows."""
        session = await self._get_session()

        name = filename or f"upload_{uuid.uuid4().hex}.png"

        with open(image_path, "rb") as f:
            data = aiohttp.FormData()
            data.add_field("image", f, filename=name, content_type="image/png")

            async with session.post(
                f"{self.server_url}/upload/image",
                data=data,
            ) as resp:
                if resp.status != 200:
                    raise RuntimeError(f"Upload failed: {resp.status}")

                result = await resp.json()
                return result.get("name", name)

    async def get_system_stats(self) -> dict:
        """Get ComfyUI system stats."""
        session = await self._get_session()

        async with session.get(f"{self.server_url}/system_stats") as resp:
            if resp.status != 200:
                return {}
            return await resp.json()

    async def list_models(self) -> dict:
        """List available models."""
        # This queries various node types for available models
        model_types = {
            "checkpoints": "CheckpointLoaderSimple",
            "diffusion_models": "UNETLoader",
            "vae": "VAELoader",
            "loras": "LoraLoaderModelOnly",
        }

        result = {}
        session = await self._get_session()

        for model_type, node_class in model_types.items():
            try:
                async with session.get(
                    f"{self.server_url}/object_info/{node_class}",
                ) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        node_data = data.get(node_class, {})
                        options = node_data.get("input", {}).get("required", {})
                        # Extract model list based on node type
                        key_map = {
                            "checkpoints": "ckpt_name",
                            "diffusion_models": "unet_name",
                            "vae": "vae_name",
                            "loras": "lora_name",
                        }
                        key = key_map.get(model_type, "")
                        if key and key in options:
                            result[model_type] = options[key][0] if options[key] else []
            except Exception as e:
                logger.debug(f"Failed to get {model_type}: {e}")
                result[model_type] = []

        return result

    async def close(self):
        """Close connections."""
        if self._session and not self._session.closed:
            await self._session.close()
        if self._ws:
            await self._ws.close()


class ComfyUIIntegration:
    """High-level ComfyUI integration for IMDE AI Studio."""

    def __init__(
        self,
        server_url: str = "http://localhost:8188",
        video_server_url: str = "http://localhost:8188",
        job_persistence: Optional[JobPersistence] = None,
        job_queue: Optional[JobQueue] = None,
        model_library: Optional[ModelLibrary] = None,
    ):
        self.client = ComfyUIClient(server_url, video_server_url)
        self.job_persistence = job_persistence
        self.job_queue = job_queue
        self.model_library = model_library
        self.templates: dict[str, WorkflowTemplate] = {}
        self.active_jobs: dict[str, ComfyUIJob] = {}

        # Load built-in templates
        self._load_builtin_templates()

    def _load_builtin_templates(self):
        """Load built-in workflow templates."""
        templates_dir = Path(__file__).parent.parent / "OpenMontage" / "tools" / "_comfyui" / "workflows"

        if templates_dir.exists():
            for workflow_file in templates_dir.glob("*.json"):
                try:
                    with open(workflow_file) as f:
                        workflow_json = json.load(f)

                    template_id = workflow_file.stem
                    self.templates[template_id] = WorkflowTemplate(
                        id=template_id,
                        name=template_id.replace("-", " ").replace("_", " ").title(),
                        description=f"Built-in {template_id} workflow",
                        category="video" if "video" in template_id or "wan" in template_id else "image",
                        workflow_json=workflow_json,
                    )
                except Exception as e:
                    logger.warning(f"Failed to load template {workflow_file}: {e}")

        # Add default templates if none loaded
        if not self.templates:
            self._create_default_templates()

    def _create_default_templates(self):
        """Create default workflow templates."""
        # WAN 2.2 Text-to-Video
        self.templates["wan22-t2v"] = WorkflowTemplate(
            id="wan22-t2v",
            name="WAN 2.2 Text-to-Video",
            description="Generate video from text using WAN 2.2 14B with 4-step LightX2V",
            category="video",
            workflow_json={},  # Loaded from file at runtime
            required_models=[
                "wan2.2_t2v_high_noise_14B_fp8_scaled.safetensors",
                "wan2.2_t2v_low_noise_14B_fp8_scaled.safetensors",
                "wan_2.1_vae.safetensors",
                "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                "wan2.2_t2v_lightx2v_4steps_lora_v1.1_high_noise.safetensors",
                "wan2.2_t2v_lightx2v_4steps_lora_v1.1_low_noise.safetensors",
            ],
            output_nodes=["16"],
            estimated_vram_mb=16000,
            estimated_duration_sec=120,
        )

        # WAN 2.2 Image-to-Video
        self.templates["wan22-i2v"] = WorkflowTemplate(
            id="wan22-i2v",
            name="WAN 2.2 Image-to-Video",
            description="Generate video from image using WAN 2.2 14B with 4-step LightX2V",
            category="video",
            workflow_json={},
            required_models=[
                "wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors",
                "wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors",
                "wan_2.1_vae.safetensors",
                "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                "wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors",
                "wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors",
            ],
            output_nodes=["108"],
            estimated_vram_mb=16000,
            estimated_duration_sec=180,
        )

        # SDXL Text-to-Image
        self.templates["sdxl-t2i"] = WorkflowTemplate(
            id="sdxl-t2i",
            name="SDXL Text-to-Image",
            description="High-quality image generation with SDXL",
            category="image",
            workflow_json={},
            required_models=["sdxl_base_1.0.safetensors", "sdxl_vae.safetensors"],
            output_nodes=["SaveImage"],
            estimated_vram_mb=8192,
            estimated_duration_sec=30,
        )

        # FLUX Text-to-Image
        self.templates["flux-t2i"] = WorkflowTemplate(
            id="flux-t2i",
            name="FLUX Text-to-Image",
            description="State-of-the-art image generation with FLUX",
            category="image",
            workflow_json={},
            required_models=["flux1-dev.safetensors", "ae.safetensors", "clip_l.safetensors", "t5xxl_fp16.safetensors"],
            output_nodes=["SaveImage"],
            estimated_vram_mb=12288,
            estimated_duration_sec=45,
        )

    async def execute_workflow(
        self,
        workflow_json: dict,
        output_nodes: list[str],
        parameters: dict = None,
        reference_image: Optional[Path] = None,
        mode: ComfyUIExecutionMode = ComfyUIExecutionMode.WEBSOCKET,
        on_progress: Optional[Callable] = None,
    ) -> dict:
        """Execute a ComfyUI workflow."""
        job_id = str(uuid.uuid4())
        prompt_id = ""

        try:
            # Apply parameter patches to workflow
            if parameters:
                workflow_json = self._patch_workflow(workflow_json, parameters)

            # Handle reference image upload
            if reference_image:
                uploaded_name = await self.client.upload_image(reference_image)
                # Patch workflow to use uploaded image
                workflow_json = self._patch_reference_image(workflow_json, uploaded_name)

            # Submit workflow
            prompt_id = await self.client.submit_workflow(workflow_json)

            # Create job tracking
            job = ComfyUIJob(
                id=job_id,
                workflow_id="custom",
                prompt_id=prompt_id,
                status="running",
                started_at=datetime.utcnow().isoformat(),
            )
            self.active_jobs[job_id] = job

            # Persist job if persistence enabled
            if self.job_persistence:
                self.job_persistence.create_job(
                    JobType.PIPELINE,
                    {"workflow": workflow_json, "parameters": parameters},
                    metadata={"comfyui_prompt_id": prompt_id, "comfyui_job_id": job_id},
                )

            # Add to queue if available
            if self.job_queue:
                self.job_queue.enqueue(job_id)

            # Wait for completion based on mode
            if mode == ComfyUIExecutionMode.WEBSOCKET:
                # Connect WebSocket if not connected
                if not self.client._ws:
                    await self.client.connect_websocket(on_progress)

                history = await self.client.wait_for_completion(
                    prompt_id,
                    timeout=3600,
                    on_progress=on_progress,
                )
            else:
                history = await self.client.wait_for_completion(
                    prompt_id,
                    timeout=3600,
                    on_progress=on_progress,
                )

            # Process outputs
            outputs = history.get("outputs", {})
            result_files = []

            for node_id in output_nodes:
                node_output = outputs.get(node_id, {})
                items = (
                    node_output.get("images", [])
                    or node_output.get("gifs", [])
                    or node_output.get("video", [])
                    or node_output.get("audio", [])
                )

                for item in items:
                    filename = item["filename"]
                    subfolder = item.get("subfolder", "")
                    folder_type = item.get("type", "output")

                    local_path = await self.client.download_output(
                        filename, subfolder, folder_type
                    )
                    result_files.append({
                        "node_id": node_id,
                        "filename": filename,
                        "subfolder": subfolder,
                        "local_path": str(local_path),
                        "url": f"/api/comfyui/output/{filename}?subfolder={subfolder}&type={folder_type}",
                    })

            job.status = "completed"
            job.completed_at = datetime.utcnow().isoformat()
            job.progress = 100.0
            job.outputs = result_files

            # Update persistence
            if self.job_persistence:
                self.job_persistence.update_job(
                    job_id,
                    status=JobStatus.COMPLETED,
                    progress=100,
                    result={"files": result_files},
                )

            if self.job_queue:
                self.job_queue.mark_completed(job_id, {"files": result_files})

            return {
                "success": True,
                "job_id": job_id,
                "prompt_id": prompt_id,
                "files": result_files,
            }

        except Exception as e:
            logger.error(f"Workflow execution failed: {e}")
            job.status = "failed"
            job.error = str(e)
            job.completed_at = datetime.utcnow().isoformat()

            if self.job_persistence:
                self.job_persistence.update_job(
                    job_id,
                    status=JobStatus.FAILED,
                    error={"message": str(e)},
                )

            if self.job_queue:
                self.job_queue.mark_failed(job_id, {"message": str(e)})

            return {
                "success": False,
                "job_id": job_id,
                "error": str(e),
            }

    async def execute_template(
        self,
        template_id: str,
        parameters: dict = None,
        reference_image: Optional[Path] = None,
        mode: ComfyUIExecutionMode = ComfyUIExecutionMode.WEBSOCKET,
        on_progress: Optional[Callable] = None,
    ) -> dict:
        """Execute a built-in workflow template."""
        template = self.templates.get(template_id)
        if not template:
            return {"success": False, "error": f"Template not found: {template_id}"}

        # Load workflow JSON from file
        workflow_path = Path(__file__).parent.parent / "OpenMontage" / "tools" / "_comfyui" / "workflows" / f"{template_id}.json"
        if not workflow_path.exists():
            return {"success": False, "error": f"Workflow file not found: {workflow_path}"}

        with open(workflow_path) as f:
            workflow_json = json.load(f)

        return await self.execute_workflow(
            workflow_json=workflow_json,
            output_nodes=template.output_nodes,
            parameters=parameters,
            reference_image=reference_image,
            mode=mode,
            on_progress=on_progress,
        )

    def _patch_workflow(self, workflow: dict, parameters: dict) -> dict:
        """Apply parameter patches to workflow."""
        import copy
        workflow = copy.deepcopy(workflow)

        for node_id, patches in parameters.items():
            if node_id in workflow:
                for key, value in patches.items():
                    if key in workflow[node_id].get("inputs", {}):
                        workflow[node_id]["inputs"][key] = value

        return workflow

    def _patch_reference_image(self, workflow: dict, image_name: str) -> dict:
        """Patch workflow to use reference image."""
        import copy
        workflow = copy.deepcopy(workflow)

        # Find LoadImage nodes and patch them
        for node_id, node in workflow.items():
            if node.get("class_type") == "LoadImage":
                if "inputs" in node and "image" in node["inputs"]:
                    node["inputs"]["image"] = image_name

        return workflow

    def list_templates(self) -> list[dict]:
        """List available workflow templates."""
        return [
            {
                "id": t.id,
                "name": t.name,
                "description": t.description,
                "category": t.category,
                "required_models": t.required_models,
                "estimated_vram_mb": t.estimated_vram_mb,
                "estimated_duration_sec": t.estimated_duration_sec,
            }
            for t in self.templates.values()
        ]

    def get_template(self, template_id: str) -> Optional[WorkflowTemplate]:
        """Get template by ID."""
        return self.templates.get(template_id)

    async def check_health(self) -> dict:
        """Check ComfyUI server health."""
        try:
            stats = await self.client.get_system_stats()
            models = await self.client.list_models()

            return {
                "status": "healthy",
                "server_url": self.client.server_url,
                "gpu_info": stats.get("devices", [{}])[0] if stats.get("devices") else {},
                "models": {k: len(v) for k, v in models.items()},
                "active_jobs": len(self.active_jobs),
            }
        except Exception as e:
            return {
                "status": "unhealthy",
                "error": str(e),
            }

    async def get_job_status(self, job_id: str) -> Optional[dict]:
        """Get status of a ComfyUI job."""
        job = self.active_jobs.get(job_id)
        if job:
            return {
                "id": job.id,
                "workflow_id": job.workflow_id,
                "prompt_id": job.prompt_id,
                "status": job.status,
                "progress": job.progress,
                "current_node": job.current_node,
                "outputs": job.outputs,
                "error": job.error,
                "started_at": job.started_at,
                "completed_at": job.completed_at,
            }
        return None

    async def cancel_job(self, job_id: str) -> bool:
        """Cancel a running job."""
        job = self.active_jobs.get(job_id)
        if not job or job.status not in ("pending", "running"):
            return False

        # ComfyUI doesn't have a direct cancel API, but we can interrupt
        # by submitting an empty prompt or using the interrupt endpoint
        try:
            session = await self.client._get_session()
            async with session.post(
                f"{self.client.server_url}/interrupt",
                json={},
            ) as resp:
                if resp.status == 200:
                    job.status = "cancelled"
                    job.completed_at = datetime.utcnow().isoformat()
                    return True
        except Exception:
            pass
        return False


# Pre-built workflow patches for common operations
WORKFLOW_PATCHES = {
    "wan22-t2v": {
        "prompt": {"2": {"text": ""}},
        "dimensions": {"11": {"width": 832, "height": 480, "length": 81, "batch_size": 1}},
        "seed": {"12": {"noise_seed": 0}},
        "output": {"16": {"filename_prefix": "wan22_t2v"}},
    },
    "wan22-i2v": {
        "prompt": {"93": {"text": ""}},
        "image": {"97": {"image": ""}},
        "dimensions": {"98": {"width": 640, "height": 640, "length": 81}},
        "seed": {"86": {"noise_seed": 0}},
        "output": {"108": {"filename_prefix": "wan22_i2v"}},
    },
}