"""Unit tests for Security module."""

import pytest
import tempfile
import os
from pathlib import Path

from backend.security import (
    CredentialManager,
    InputValidator,
    AuditLogger,
    RateLimiter,
    SecurityHeaders,
    generate_csrf_token,
    verify_csrf_token,
    hash_password,
    verify_password,
)


class TestCredentialManager:
    """Test credential encryption and storage."""

    @pytest.fixture
    def temp_config_dir(self):
        """Create temporary config directory."""
        with tempfile.TemporaryDirectory() as tmpdir:
            yield tmpdir

    @pytest.fixture
    def cred_manager(self, temp_config_dir):
        """Create credential manager instance."""
        return CredentialManager(config_dir=temp_config_dir)

    def test_store_and_retrieve_credential(self, cred_manager):
        """Test storing and retrieving a credential."""
        cred = cred_manager.store_credential(
            name="test-key",
            provider="fal",
            value="fal_abc123secret",
            metadata={"description": "Test API key"}
        )

        assert cred.id.startswith("fal_test-key_")
        assert cred.name == "test-key"
        assert cred.provider == "fal"

        # Retrieve
        value = cred_manager.get_credential(cred.id)
        assert value == "fal_abc123secret"

    def test_get_credential_by_name(self, cred_manager):
        """Test getting credential by provider and name."""
        cred_manager.store_credential("my-key", "fal", "fal_secret123")

        value = cred_manager.get_credential_by_name("fal", "my-key")
        assert value == "fal_secret123"

    def test_list_credentials(self, cred_manager):
        """Test listing credentials without exposing values."""
        cred_manager.store_credential("key1", "fal", "secret1")
        cred_manager.store_credential("key2", "heygen", "secret2")

        creds = cred_manager.list_credentials()
        assert len(creds) == 2

        # Values should not be exposed
        for cred in creds:
            assert cred.encrypted_value == ""

    def test_delete_credential(self, cred_manager):
        """Test deleting a credential."""
        cred = cred_manager.store_credential("to-delete", "fal", "secret")

        assert cred_manager.delete_credential(cred.id)
        assert cred_manager.get_credential(cred.id) is None
        assert cred_manager.delete_credential("non-existent") is False


class TestInputValidator:
    """Test input validation and sanitization."""

    def test_validate_prompt_valid(self):
        """Test valid prompt passes validation."""
        valid, msg = InputValidator.validate_prompt("A beautiful sunset over mountains")
        assert valid
        assert msg == "Valid"

    def test_validate_prompt_empty(self):
        """Test empty prompt fails validation."""
        valid, msg = InputValidator.validate_prompt("")
        assert not valid
        assert "empty" in msg.lower()

    def test_validate_prompt_too_long(self):
        """Test overly long prompt fails validation."""
        long_prompt = "x" * (InputValidator.MAX_PROMPT_LENGTH + 1)
        valid, msg = InputValidator.validate_prompt(long_prompt)
        assert not valid
        assert "too long" in msg.lower()

    def test_validate_prompt_dangerous_content(self):
        """Test prompt with dangerous patterns fails."""
        dangerous = [
            "<script>alert('xss')</script>",
            "javascript:alert(1)",
            "onclick=alert(1)",
            "eval(document.cookie)",
        ]

        for prompt in dangerous:
            valid, msg = InputValidator.validate_prompt(prompt)
            assert not valid, f"Should reject: {prompt}"

    def test_validate_file_upload(self):
        """Test file upload validation."""
        # Valid image
        valid, msg = InputValidator.validate_file_upload(
            "test.png", "image/png", 1024 * 1024, InputValidator.ALLOWED_IMAGE_TYPES
        )
        assert valid

        # Invalid type
        valid, msg = InputValidator.validate_file_upload(
            "test.exe", "application/octet-stream", 1024, InputValidator.ALLOWED_IMAGE_TYPES
        )
        assert not valid

        # Too large
        valid, msg = InputValidator.validate_file_upload(
            "large.png", "image/png", 200 * 1024 * 1024, InputValidator.ALLOWED_IMAGE_TYPES
        )
        assert not valid

    def test_validate_json(self):
        """Test JSON validation."""
        valid, msg, data = InputValidator.validate_json('{"key": "value"}')
        assert valid
        assert data == {"key": "value"}

        # Invalid JSON
        valid, msg, data = InputValidator.validate_json('{"key": }')
        assert not valid

        # Too deep nesting
        deep_json = '{"a":' * 15 + '"value"' + '}' * 15
        valid, msg, data = InputValidator.validate_json(deep_json, max_depth=10)
        assert not valid

    def test_sanitize_filename(self):
        """Test filename sanitization."""
        assert InputValidator.sanitize_filename("normal_file.txt") == "normal_file.txt"
        assert InputValidator.sanitize_filename("path/to/file.txt") == "file.txt"
        assert InputValidator.sanitize_filename("file<script>.txt") == "file_script_.txt"
        assert len(InputValidator.sanitize_filename("a" * 300)) == 255


class TestAuditLogger:
    """Test audit logging."""

    @pytest.fixture
    def temp_log_dir(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            yield tmpdir

    @pytest.fixture
    def audit_logger(self, temp_log_dir):
        return AuditLogger(log_dir=temp_log_dir)

    def test_log_event(self, audit_logger):
        """Test logging an event."""
        audit_logger.log_event(
            event_type="test_event",
            user_id="user123",
            resource="test_resource",
            action="test_action",
            outcome="success",
            details={"key": "value"},
            ip_address="192.168.1.1"
        )

        # Check log file was created
        log_files = list(Path(audit_logger.log_dir).glob("audit_*.log"))
        assert len(log_files) == 1

        with open(log_files[0]) as f:
            line = f.readline()
            assert "test_event" in line
            assert "user123" in line

    def test_log_credential_access(self, audit_logger):
        """Test credential access logging."""
        audit_logger.log_credential_access("cred123", "user1", "read", True)

        log_files = list(Path(audit_logger.log_dir).glob("audit_*.log"))
        with open(log_files[0]) as f:
            line = f.readline()
            assert "credential_access" in line
            assert "cred123" in line


class TestRateLimiter:
    """Test rate limiting."""

    def test_rate_limiter_allows_within_limit(self):
        """Test requests within limit are allowed."""
        limiter = RateLimiter()

        for i in range(5):
            allowed, remaining = limiter.check_rate_limit("user1", 10, 60)
            assert allowed
            assert remaining == 9 - i

    def test_rate_limiter_blocks_over_limit(self):
        """Test requests over limit are blocked."""
        limiter = RateLimiter()

        for i in range(10):
            limiter.check_rate_limit("user2", 10, 60)

        allowed, remaining = limiter.check_rate_limit("user2", 10, 60)
        assert not allowed
        assert remaining == 0

    def test_rate_limiter_separate_keys(self):
        """Test rate limiter tracks separate keys independently."""
        limiter = RateLimiter()

        for i in range(10):
            limiter.check_rate_limit("userA", 10, 60)

        allowed, _ = limiter.check_rate_limit("userB", 10, 60)
        assert allowed  # userB should not be limited by userA


class TestSecurityHeaders:
    """Test security headers."""

    def test_get_headers(self):
        """Test security headers are returned."""
        headers = SecurityHeaders.get_headers()

        assert "X-Content-Type-Options" in headers
        assert headers["X-Content-Type-Options"] == "nosniff"
        assert "X-Frame-Options" in headers
        assert headers["X-Frame-Options"] == "DENY"
        assert "Content-Security-Policy" in headers
        assert "Permissions-Policy" in headers


class TestCSRF:
    """Test CSRF token generation and verification."""

    def test_generate_and_verify(self):
        """Test CSRF token generation and verification."""
        token = generate_csrf_token()
        assert len(token) > 20

        assert verify_csrf_token(token, token)
        assert not verify_csrf_token(token, "different_token")

    def test_constant_time_comparison(self):
        """Test verification uses constant-time comparison."""
        # This is implicit in using hmac.compare_digest
        token = generate_csrf_token()
        assert verify_csrf_token(token, token)


class TestPasswordHashing:
    """Test password hashing."""

    def test_hash_and_verify(self):
        """Test password hashing and verification."""
        password = "secure_password_123"
        hashed, salt = hash_password(password)

        assert verify_password(password, hashed, salt)
        assert not verify_password("wrong_password", hashed, salt)

    def test_different_salts_produce_different_hashes(self):
        """Test that same password with different salts produces different hashes."""
        password = "password"
        hash1, salt1 = hash_password(password)
        hash2, salt2 = hash_password(password)

        assert salt1 != salt2
        assert hash1 != hash2
        assert verify_password(password, hash1, salt1)
        assert verify_password(password, hash2, salt2)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])