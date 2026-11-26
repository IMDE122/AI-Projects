"""Unit tests for Job Persistence."""

import pytest
import tempfile
import os
from pathlib import Path

from backend.job_persistence import (
    JobPersistence,
    JobQueue,
    GenerationJob,
    JobType,
    JobStatus,
)


class TestJobPersistence:
    """Test job persistence functionality."""

    @pytest.fixture
    def temp_db(self):
        """Create temporary database."""
        with tempfile.NamedTemporaryFile(suffix='.db', delete=False) as f:
            db_path = f.name
        yield db_path
        os.unlink(db_path)

    @pytest.fixture
    def persistence(self, temp_db):
        """Create job persistence instance."""
        return JobPersistence(db_path=temp_db)

    def test_create_job(self, persistence):
        """Test creating a job."""
        job = persistence.create_job(
            JobType.VIDEO,
            request={"prompt": "Test video", "model": "seedance_2_0"},
            estimated_cost=0.75,
            metadata={"user_id": "123"},
        )

        assert job.id is not None
        assert job.type == JobType.VIDEO
        assert job.status == JobStatus.PENDING
        assert job.request["prompt"] == "Test video"
        assert job.estimated_cost == 0.75
        assert job.metadata["user_id"] == "123"

    def test_get_job(self, persistence):
        """Test retrieving a job."""
        created = persistence.create_job(JobType.IMAGE, request={"prompt": "Test"})
        retrieved = persistence.get_job(created.id)

        assert retrieved is not None
        assert retrieved.id == created.id
        assert retrieved.type == JobType.IMAGE

    def test_update_job(self, persistence):
        """Test updating job fields."""
        job = persistence.create_job(JobType.VIDEO, request={})

        # Update status
        assert persistence.update_job(job.id, status=JobStatus.RUNNING)
        updated = persistence.get_job(job.id)
        assert updated.status == JobStatus.RUNNING
        assert updated.started_at is not None

        # Update progress
        assert persistence.update_job(job.id, progress=50, current_stage="Generating")
        updated = persistence.get_job(job.id)
        assert updated.progress == 50
        assert updated.current_stage == "Generating"

        # Complete job
        assert persistence.update_job(
            job.id,
            status=JobStatus.COMPLETED,
            progress=100,
            result={"url": "http://example.com/video.mp4"},
            actual_cost=0.70,
        )
        updated = persistence.get_job(job.id)
        assert updated.status == JobStatus.COMPLETED
        assert updated.progress == 100
        assert updated.result["url"] == "http://example.com/video.mp4"
        assert updated.actual_cost == 0.70
        assert updated.completed_at is not None

    def test_list_jobs_with_filters(self, persistence):
        """Test listing jobs with filters."""
        # Create jobs of different types and statuses
        job1 = persistence.create_job(JobType.VIDEO, request={})
        job2 = persistence.create_job(JobType.IMAGE, request={})
        job3 = persistence.create_job(JobType.VIDEO, request={})

        # Complete one
        persistence.update_job(job1.id, status=JobStatus.COMPLETED)
        persistence.update_job(job2.id, status=JobStatus.FAILED)

        # Filter by type
        video_jobs = persistence.list_jobs(job_type=JobType.VIDEO)
        assert len(video_jobs) == 2

        # Filter by status
        completed = persistence.list_jobs(status=JobStatus.COMPLETED)
        assert len(completed) == 1
        assert completed[0].id == job1.id

        failed = persistence.list_jobs(status=JobStatus.FAILED)
        assert len(failed) == 1
        assert failed[0].id == job2.id

    def test_delete_job(self, persistence):
        """Test deleting a job."""
        job = persistence.create_job(JobType.AUDIO, request={})

        assert persistence.delete_job(job.id)
        assert persistence.get_job(job.id) is None
        assert not persistence.delete_job("non-existent")

    def test_get_stats(self, persistence):
        """Test job statistics."""
        job1 = persistence.create_job(JobType.VIDEO, request={}, estimated_cost=1.0)
        job2 = persistence.create_job(JobType.IMAGE, request={}, estimated_cost=0.05)

        persistence.update_job(job1.id, status=JobStatus.COMPLETED, actual_cost=0.95)
        persistence.update_job(job2.id, status=JobStatus.COMPLETED, actual_cost=0.05)

        stats = persistence.get_stats()
        assert stats["total_jobs"] == 2
        assert stats["by_type_status"]["video_completed"] == 1
        assert stats["by_type_status"]["image_completed"] == 1
        assert stats["total_cost"] == 1.0
        assert abs(stats["average_cost"] - 0.5) < 0.01

    def test_cleanup_old_jobs(self, persistence):
        """Test cleaning up old jobs."""
        # Create old completed jobs
        for i in range(5):
            job = persistence.create_job(JobType.VIDEO, request={})
            persistence.update_job(job.id, status=JobStatus.COMPLETED)
            # Manually set old date
            import sqlite3
            with sqlite3.connect(persistence.db_path) as conn:
                conn.execute(
                    "UPDATE jobs SET created_at = ? WHERE id = ?",
                    ("2020-01-01T00:00:00", job.id)
                )
                conn.commit()

        # Create recent job
        recent = persistence.create_job(JobType.IMAGE, request={})
        persistence.update_job(recent.id, status=JobStatus.COMPLETED)

        # Cleanup with keep_completed=1
        deleted = persistence.cleanup_old_jobs(days=30, keep_completed=1)
        assert deleted == 4  # 5 old - 1 kept

        # Recent job should remain
        assert persistence.get_job(recent.id) is not None


class TestJobQueue:
    """Test job queue functionality."""

    @pytest.fixture
    def temp_db(self):
        with tempfile.NamedTemporaryFile(suffix='.db', delete=False) as f:
            db_path = f.name
        yield db_path
        os.unlink(db_path)

    @pytest.fixture
    def persistence(self, temp_db):
        return JobPersistence(db_path=temp_db)

    @pytest.fixture
    def queue(self, persistence):
        return JobQueue(persistence, max_concurrent=2)

    def test_enqueue(self, queue, persistence):
        """Test enqueueing a job."""
        job = persistence.create_job(JobType.VIDEO, request={})

        assert queue.enqueue(job.id)
        assert job.id in queue.pending_queue

        # Check status updated
        updated = persistence.get_job(job.id)
        assert updated.status == JobStatus.QUEUED

    def test_queue_processing(self, queue, persistence):
        """Test queue processes jobs up to max_concurrent."""
        # Create 3 jobs
        jobs = [persistence.create_job(JobType.VIDEO, request={}) for _ in range(3)]

        for job in jobs:
            queue.enqueue(job.id)

        # Should have 2 running (max_concurrent=2) and 1 pending
        assert len(queue.running_jobs) == 2
        assert len(queue.pending_queue) == 1

    def test_mark_completed(self, queue, persistence):
        """Test marking job as completed."""
        job = persistence.create_job(JobType.VIDEO, request={})
        queue.enqueue(job.id)

        # Mark as running first
        queue.mark_running(job.id, route="cloud:fal")

        # Complete
        assert queue.mark_completed(job.id, {"url": "http://example.com/video.mp4"}, 0.75)

        updated = persistence.get_job(job.id)
        assert updated.status == JobStatus.COMPLETED
        assert updated.result["url"] == "http://example.com/video.mp4"
        assert updated.actual_cost == 0.75
        assert job.id not in queue.running_jobs

    def test_mark_failed(self, queue, persistence):
        """Test marking job as failed."""
        job = persistence.create_job(JobType.IMAGE, request={})
        queue.enqueue(job.id)
        queue.mark_running(job.id)

        assert queue.mark_failed(job.id, {"message": "Generation failed"})

        updated = persistence.get_job(job.id)
        assert updated.status == JobStatus.FAILED
        assert updated.error["message"] == "Generation failed"

    def test_cancel_job(self, queue, persistence):
        """Test cancelling a job."""
        job = persistence.create_job(JobType.VIDEO, request={})
        queue.enqueue(job.id)

        assert queue.mark_cancelled(job.id)

        updated = persistence.get_job(job.id)
        assert updated.status == JobStatus.CANCELLED
        assert job.id not in queue.running_jobs
        assert job.id not in queue.pending_queue

    def test_update_progress(self, queue, persistence):
        """Test updating job progress."""
        job = persistence.create_job(JobType.VIDEO, request={})
        queue.mark_running(job.id)

        assert queue.update_progress(job.id, 50, "Generating", "Creating frames")

        updated = persistence.get_job(job.id)
        assert updated.progress == 50
        assert updated.current_stage == "Generating"
        assert updated.current_detail == "Creating frames"

    def test_get_queue_status(self, queue, persistence):
        """Test getting queue status."""
        job1 = persistence.create_job(JobType.VIDEO, request={})
        job2 = persistence.create_job(JobType.IMAGE, request={})

        queue.enqueue(job1.id)
        queue.enqueue(job2.id)
        queue.mark_running(job1.id)

        status = queue.get_queue_status()
        assert status["running"] == 1
        assert status["pending"] == 1
        assert status["max_concurrent"] == 2
        assert job1.id in status["running_jobs"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])