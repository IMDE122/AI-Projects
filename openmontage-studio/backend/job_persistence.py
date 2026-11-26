"""Job Persistence for IMDE AI Studio.

Provides persistent storage for generation jobs with SQLite/Redis backend.
"""

from __future__ import annotations

import json
import logging
import sqlite3
import time
import uuid
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from pathlib import Path
from typing import Any, Optional

logger = logging.getLogger(__name__)


class JobType(str, Enum):
    VIDEO = "video"
    IMAGE = "image"
    AUDIO = "audio"
    PIPELINE = "pipeline"
    TEXT = "text"


class JobStatus(str, Enum):
    PENDING = "pending"
    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


@dataclass
class GenerationJob:
    """Persistent generation job record."""
    id: str
    type: JobType
    status: JobStatus
    progress: int = 0
    current_stage: str = ""
    current_detail: str = ""
    route: str = ""  # Execution route used
    request: dict = field(default_factory=dict)
    result: Optional[dict] = None
    error: Optional[dict] = None
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    estimated_cost: float = 0.0
    actual_cost: float = 0.0
    metadata: dict = field(default_factory=dict)

    def to_dict(self) -> dict:
        data = asdict(self)
        data["type"] = self.type.value
        data["status"] = self.status.value
        return data

    @classmethod
    def from_dict(cls, data: dict) -> "GenerationJob":
        data = data.copy()
        data["type"] = JobType(data["type"])
        data["status"] = JobStatus(data["status"])
        return cls(**data)


class JobPersistence:
    """Persistent job storage with SQLite backend."""

    def __init__(self, db_path: str = "./data/jobs.db"):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _init_db(self):
        """Initialize database schema."""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS jobs (
                    id TEXT PRIMARY KEY,
                    type TEXT NOT NULL,
                    status TEXT NOT NULL,
                    progress INTEGER DEFAULT 0,
                    current_stage TEXT DEFAULT '',
                    current_detail TEXT DEFAULT '',
                    route TEXT DEFAULT '',
                    request TEXT NOT NULL,
                    result TEXT,
                    error TEXT,
                    created_at TEXT NOT NULL,
                    started_at TEXT,
                    completed_at TEXT,
                    estimated_cost REAL DEFAULT 0.0,
                    actual_cost REAL DEFAULT 0.0,
                    metadata TEXT DEFAULT '{}'
                )
            """)
            conn.execute("CREATE INDEX IF NOT EXISTS idx_status ON jobs(status)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_type ON jobs(type)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_created ON jobs(created_at)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_route ON jobs(route)")
            conn.commit()

    def create_job(
        self,
        job_type: JobType,
        request: dict,
        estimated_cost: float = 0.0,
        metadata: dict = None
    ) -> GenerationJob:
        """Create a new job record."""
        job = GenerationJob(
            id=str(uuid.uuid4()),
            type=job_type,
            status=JobStatus.PENDING,
            request=request,
            estimated_cost=estimated_cost,
            metadata=metadata or {},
        )

        with sqlite3.connect(self.db_path) as conn:
            data = job.to_dict()
            data["request"] = json.dumps(data["request"])
            data["metadata"] = json.dumps(data["metadata"])
            data["result"] = json.dumps(data["result"]) if data["result"] else None
            data["error"] = json.dumps(data["error"]) if data["error"] else None

            columns = ", ".join(data.keys())
            placeholders = ", ".join(["?" for _ in data])
            conn.execute(f"INSERT INTO jobs ({columns}) VALUES ({placeholders})", tuple(data.values()))
            conn.commit()

        logger.info(f"Created job: {job.id} ({job.type.value})")
        return job

    def get_job(self, job_id: str) -> Optional[GenerationJob]:
        """Get job by ID."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.row_factory = sqlite3.Row
                cursor = conn.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
                row = cursor.fetchone()
                if row:
                    return self._row_to_job(row)
        except Exception as e:
            logger.error(f"Failed to get job {job_id}: {e}")
        return None

    def update_job(
        self,
        job_id: str,
        status: JobStatus = None,
        progress: int = None,
        current_stage: str = None,
        current_detail: str = None,
        route: str = None,
        result: dict = None,
        error: dict = None,
        actual_cost: float = None,
    ) -> bool:
        """Update job fields."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                updates = []
                params = []

                if status is not None:
                    updates.append("status = ?")
                    params.append(status.value)
                    if status == JobStatus.RUNNING and not self.get_job(job_id).started_at:
                        updates.append("started_at = ?")
                        params.append(datetime.utcnow().isoformat())
                    if status in (JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED):
                        updates.append("completed_at = ?")
                        params.append(datetime.utcnow().isoformat())

                if progress is not None:
                    updates.append("progress = ?")
                    params.append(progress)

                if current_stage is not None:
                    updates.append("current_stage = ?")
                    params.append(current_stage)

                if current_detail is not None:
                    updates.append("current_detail = ?")
                    params.append(current_detail)

                if route is not None:
                    updates.append("route = ?")
                    params.append(route)

                if result is not None:
                    updates.append("result = ?")
                    params.append(json.dumps(result))

                if error is not None:
                    updates.append("error = ?")
                    params.append(json.dumps(error))

                if actual_cost is not None:
                    updates.append("actual_cost = ?")
                    params.append(actual_cost)

                if not updates:
                    return True

                params.append(job_id)
                conn.execute(f"UPDATE jobs SET {', '.join(updates)} WHERE id = ?", params)
                conn.commit()

            return True
        except Exception as e:
            logger.error(f"Failed to update job {job_id}: {e}")
            return False

    def list_jobs(
        self,
        job_type: JobType = None,
        status: JobStatus = None,
        route: str = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[GenerationJob]:
        """List jobs with filters."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.row_factory = sqlite3.Row

                query = "SELECT * FROM jobs WHERE 1=1"
                params = []

                if job_type:
                    query += " AND type = ?"
                    params.append(job_type.value)
                if status:
                    query += " AND status = ?"
                    params.append(status.value)
                if route:
                    query += " AND route = ?"
                    params.append(route)

                query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
                params.extend([limit, offset])

                cursor = conn.execute(query, params)
                return [self._row_to_job(row) for row in cursor.fetchall()]
        except Exception as e:
            logger.error(f"Failed to list jobs: {e}")
            return []

    def delete_job(self, job_id: str) -> bool:
        """Delete a job record."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
                conn.commit()
            return True
        except Exception as e:
            logger.error(f"Failed to delete job {job_id}: {e}")
            return False

    def get_stats(self) -> dict:
        """Get job statistics."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.execute("""
                    SELECT type, status, COUNT(*) as count
                    FROM jobs
                    GROUP BY type, status
                """)
                by_type_status = {}
                for row in cursor.fetchall():
                    key = f"{row[0]}_{row[1]}"
                    by_type_status[key] = row[2]

                cursor = conn.execute("SELECT COUNT(*) FROM jobs")
                total = cursor.fetchone()[0]

                cursor = conn.execute("SELECT AVG(actual_cost) FROM jobs WHERE actual_cost > 0")
                avg_cost = cursor.fetchone()[0] or 0

                cursor = conn.execute("SELECT SUM(actual_cost) FROM jobs")
                total_cost = cursor.fetchone()[0] or 0

            return {
                "total_jobs": total,
                "by_type_status": by_type_status,
                "average_cost": avg_cost,
                "total_cost": total_cost,
            }
        except Exception as e:
            logger.error(f"Failed to get stats: {e}")
            return {}

    def cleanup_old_jobs(self, days: int = 30, keep_completed: int = 100) -> int:
        """Clean up old job records."""
        try:
            from datetime import timedelta
            cutoff = (datetime.utcnow() - timedelta(days=days)).isoformat()

            with sqlite3.connect(self.db_path) as conn:
                # Keep recent completed jobs
                conn.execute("""
                    DELETE FROM jobs
                    WHERE created_at < ?
                    AND status IN ('completed', 'failed', 'cancelled')
                    AND id NOT IN (
                        SELECT id FROM jobs
                        WHERE status IN ('completed', 'failed', 'cancelled')
                        ORDER BY created_at DESC
                        LIMIT ?
                    )
                """, (cutoff, keep_completed))
                deleted = conn.rowcount
                conn.commit()

            logger.info(f"Cleaned up {deleted} old job records")
            return deleted
        except Exception as e:
            logger.error(f"Failed to cleanup jobs: {e}")
            return 0

    def _row_to_job(self, row: sqlite3.Row) -> GenerationJob:
        """Convert database row to GenerationJob."""
        data = dict(row)
        data["request"] = json.loads(data["request"])
        data["metadata"] = json.loads(data["metadata"])
        data["result"] = json.loads(data["result"]) if data["result"] else None
        data["error"] = json.loads(data["error"]) if data["error"] else None
        return GenerationJob.from_dict(data)


class JobQueue:
    """In-memory job queue with persistence."""

    def __init__(self, persistence: JobPersistence, max_concurrent: int = 3):
        self.persistence = persistence
        self.max_concurrent = max_concurrent
        self.running_jobs: set[str] = set()
        self.pending_queue: list[str] = []

    def enqueue(self, job_id: str) -> bool:
        """Add job to queue."""
        job = self.persistence.get_job(job_id)
        if not job:
            return False

        if job.status != JobStatus.PENDING:
            return False

        self.persistence.update_job(job_id, status=JobStatus.QUEUED)
        self.pending_queue.append(job_id)
        self._process_queue()
        return True

    def _process_queue(self):
        """Process pending queue."""
        while len(self.running_jobs) < self.max_concurrent and self.pending_queue:
            job_id = self.pending_queue.pop(0)
            self.running_jobs.add(job_id)
            # Actual execution would be triggered here
            # This is just queue management

    def mark_running(self, job_id: str, route: str = "") -> bool:
        """Mark job as running."""
        if job_id not in self.running_jobs:
            self.running_jobs.add(job_id)

        return self.persistence.update_job(
            job_id,
            status=JobStatus.RUNNING,
            route=route,
            progress=0,
        )

    def mark_completed(self, job_id: str, result: dict, actual_cost: float = 0.0) -> bool:
        """Mark job as completed."""
        self.running_jobs.discard(job_id)
        success = self.persistence.update_job(
            job_id,
            status=JobStatus.COMPLETED,
            progress=100,
            result=result,
            actual_cost=actual_cost,
        )
        self._process_queue()
        return success

    def mark_failed(self, job_id: str, error: dict) -> bool:
        """Mark job as failed."""
        self.running_jobs.discard(job_id)
        success = self.persistence.update_job(
            job_id,
            status=JobStatus.FAILED,
            error=error,
        )
        self._process_queue()
        return success

    def mark_cancelled(self, job_id: str) -> bool:
        """Mark job as cancelled."""
        self.running_jobs.discard(job_id)
        if job_id in self.pending_queue:
            self.pending_queue.remove(job_id)

        return self.persistence.update_job(
            job_id,
            status=JobStatus.CANCELLED,
        )

    def update_progress(
        self,
        job_id: str,
        progress: int,
        stage: str = "",
        detail: str = ""
    ) -> bool:
        """Update job progress."""
        return self.persistence.update_job(
            job_id,
            progress=progress,
            current_stage=stage,
            current_detail=detail,
        )

    def get_queue_status(self) -> dict:
        """Get queue status."""
        return {
            "running": len(self.running_jobs),
            "pending": len(self.pending_queue),
            "max_concurrent": self.max_concurrent,
            "running_jobs": list(self.running_jobs),
        }