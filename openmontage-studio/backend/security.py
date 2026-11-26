"""Security module for IMDE AI Studio.

Handles credential encryption, secure storage, input validation, and audit logging.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Optional

from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

logger = logging.getLogger(__name__)


@dataclass
class Credential:
    """Encrypted credential entry."""
    id: str
    name: str
    provider: str
    encrypted_value: str
    metadata: dict = field(default_factory=dict)
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    last_used: Optional[str] = None


class CredentialManager:
    """Manages encrypted credential storage."""

    def __init__(self, config_dir: str = "./config"):
        self.config_dir = Path(config_dir)
        self.config_dir.mkdir(parents=True, exist_ok=True)

        self.credentials_file = self.config_dir / "credentials.enc"
        self.master_key_file = self.config_dir / "master.key"
        self.salt_file = self.config_dir / "salt.bin"

        self._fernet: Optional[Fernet] = None
        self._init_encryption()

    def _init_encryption(self):
        """Initialize encryption with master key."""
        # Try to load existing master key
        if self.master_key_file.exists() and self.salt_file.exists():
            with open(self.master_key_file, "rb") as f:
                master_key = f.read()
            with open(self.salt_file, "rb") as f:
                salt = f.read()
        else:
            # Generate new master key
            salt = secrets.token_bytes(16)
            master_key = secrets.token_bytes(32)

            # Save for future use
            with open(self.salt_file, "wb") as f:
                f.write(salt)
            with open(self.master_key_file, "wb") as f:
                f.write(master_key)

            # Set restrictive permissions
            os.chmod(self.master_key_file, 0o600)
            os.chmod(self.salt_file, 0o600)

        # Derive Fernet key from master key
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=100000,
        )
        fernet_key = base64.urlsafe_b64encode(kdf.derive(master_key))
        self._fernet = Fernet(fernet_key)

    def _encrypt(self, value: str) -> str:
        """Encrypt a string value."""
        if not self._fernet:
            raise RuntimeError("Encryption not initialized")
        encrypted = self._fernet.encrypt(value.encode())
        return base64.urlsafe_b64encode(encrypted).decode()

    def _decrypt(self, encrypted_value: str) -> str:
        """Decrypt a string value."""
        if not self._fernet:
            raise RuntimeError("Encryption not initialized")
        encrypted_bytes = base64.urlsafe_b64decode(encrypted_value.encode())
        decrypted = self._fernet.decrypt(encrypted_bytes)
        return decrypted.decode()

    def store_credential(self, name: str, provider: str, value: str, metadata: dict = None) -> Credential:
        """Store a credential securely."""
        credential_id = f"{provider}_{name}_{secrets.token_hex(4)}"
        encrypted = self._encrypt(value)

        credential = Credential(
            id=credential_id,
            name=name,
            provider=provider,
            encrypted_value=encrypted,
            metadata=metadata or {},
        )

        self._save_credential(credential)
        logger.info(f"Stored credential: {credential_id}")
        return credential

    def get_credential(self, credential_id: str) -> Optional[str]:
        """Retrieve and decrypt a credential."""
        credential = self._load_credential(credential_id)
        if not credential:
            return None

        try:
            value = self._decrypt(credential.encrypted_value)
            credential.last_used = datetime.utcnow().isoformat()
            self._save_credential(credential)
            return value
        except Exception as e:
            logger.error(f"Failed to decrypt credential {credential_id}: {e}")
            return None

    def get_credential_by_name(self, provider: str, name: str) -> Optional[str]:
        """Get credential by provider and name."""
        credentials = self.list_credentials(provider=provider)
        for cred in credentials:
            if cred.name == name:
                return self.get_credential(cred.id)
        return None

    def list_credentials(self, provider: str = None) -> list[Credential]:
        """List stored credentials (without decrypting values)."""
        try:
            if not self.credentials_file.exists():
                return []

            with open(self.credentials_file, "r") as f:
                data = json.load(f)

            credentials = []
            for item in data:
                if provider and item.get("provider") != provider:
                    continue
                # Don't include encrypted value in listing
                cred = Credential(
                    id=item["id"],
                    name=item["name"],
                    provider=item["provider"],
                    encrypted_value="",  # Don't expose
                    metadata=item.get("metadata", {}),
                    created_at=item.get("created_at", ""),
                    updated_at=item.get("updated_at", ""),
                    last_used=item.get("last_used"),
                )
                credentials.append(cred)

            return credentials
        except Exception as e:
            logger.error(f"Failed to list credentials: {e}")
            return []

    def delete_credential(self, credential_id: str) -> bool:
        """Delete a credential."""
        try:
            if not self.credentials_file.exists():
                return False

            with open(self.credentials_file, "r") as f:
                data = json.load(f)

            data = [item for item in data if item["id"] != credential_id]

            with open(self.credentials_file, "w") as f:
                json.dump(data, f, indent=2)

            logger.info(f"Deleted credential: {credential_id}")
            return True
        except Exception as e:
            logger.error(f"Failed to delete credential {credential_id}: {e}")
            return False

    def _save_credential(self, credential: Credential):
        """Save credential to encrypted file."""
        try:
            data = []
            if self.credentials_file.exists():
                with open(self.credentials_file, "r") as f:
                    data = json.load(f)

            # Update or add
            cred_data = {
                "id": credential.id,
                "name": credential.name,
                "provider": credential.provider,
                "encrypted_value": credential.encrypted_value,
                "metadata": credential.metadata,
                "created_at": credential.created_at,
                "updated_at": credential.updated_at,
                "last_used": credential.last_used,
            }

            # Remove existing with same ID
            data = [item for item in data if item["id"] != credential.id]
            data.append(cred_data)

            with open(self.credentials_file, "w") as f:
                json.dump(data, f, indent=2)

            # Set restrictive permissions
            os.chmod(self.credentials_file, 0o600)
        except Exception as e:
            logger.error(f"Failed to save credential: {e}")
            raise

    def _load_credential(self, credential_id: str) -> Optional[Credential]:
        """Load credential from encrypted file."""
        try:
            if not self.credentials_file.exists():
                return None

            with open(self.credentials_file, "r") as f:
                data = json.load(f)

            for item in data:
                if item["id"] == credential_id:
                    return Credential(
                        id=item["id"],
                        name=item["name"],
                        provider=item["provider"],
                        encrypted_value=item["encrypted_value"],
                        metadata=item.get("metadata", {}),
                        created_at=item.get("created_at", ""),
                        updated_at=item.get("updated_at", ""),
                        last_used=item.get("last_used"),
                    )
        except Exception as e:
            logger.error(f"Failed to load credential {credential_id}: {e}")
        return None


class InputValidator:
    """Validates and sanitizes user inputs."""

    # Maximum sizes
    MAX_PROMPT_LENGTH = 10000
    MAX_FILE_SIZE_MB = 100
    MAX_JSON_SIZE_KB = 100

    # Allowed file types
    ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/quicktime"}
    ALLOWED_AUDIO_TYPES = {"audio/mpeg", "audio/wav", "audio/ogg", "audio/mp3"}
    ALLOWED_MODEL_TYPES = {"application/octet-stream"}  # For model files

    @classmethod
    def validate_prompt(cls, prompt: str) -> tuple[bool, str]:
        """Validate a text prompt."""
        if not prompt or not prompt.strip():
            return False, "Prompt cannot be empty"

        if len(prompt) > cls.MAX_PROMPT_LENGTH:
            return False, f"Prompt too long (max {cls.MAX_PROMPT_LENGTH} characters)"

        # Check for potentially dangerous patterns
        dangerous_patterns = [
            "<script",
            "javascript:",
            "onerror=",
            "onload=",
            "eval(",
            "exec(",
            "system(",
        ]
        prompt_lower = prompt.lower()
        for pattern in dangerous_patterns:
            if pattern in prompt_lower:
                return False, f"Prompt contains potentially dangerous content: {pattern}"

        return True, "Valid"

    @classmethod
    def validate_file_upload(
        cls,
        filename: str,
        content_type: str,
        size_bytes: int,
        allowed_types: set = None
    ) -> tuple[bool, str]:
        """Validate file upload."""
        if size_bytes > cls.MAX_FILE_SIZE_MB * 1024 * 1024:
            return False, f"File too large (max {cls.MAX_FILE_SIZE_MB}MB)"

        if allowed_types and content_type not in allowed_types:
            return False, f"File type not allowed: {content_type}"

        # Check filename
        dangerous_extensions = {".exe", ".bat", ".sh", ".py", ".js", ".php", ".jar"}
        ext = Path(filename).suffix.lower()
        if ext in dangerous_extensions:
            return False, f"File extension not allowed: {ext}"

        return True, "Valid"

    @classmethod
    def validate_json(cls, json_str: str, max_depth: int = 10) -> tuple[bool, str, Any]:
        """Validate JSON input."""
        if len(json_str) > cls.MAX_JSON_SIZE_KB * 1024:
            return False, f"JSON too large (max {cls.MAX_JSON_SIZE_KB}KB)", None

        try:
            parsed = json.loads(json_str)
        except json.JSONDecodeError as e:
            return False, f"Invalid JSON: {e}", None

        # Check depth
        def check_depth(obj, current_depth=0):
            if current_depth > max_depth:
                return False
            if isinstance(obj, dict):
                return all(check_depth(v, current_depth + 1) for v in obj.values())
            elif isinstance(obj, list):
                return all(check_depth(item, current_depth + 1) for item in obj)
            return True

        if not check_depth(parsed):
            return False, f"JSON nesting too deep (max {max_depth})", None

        return True, "Valid", parsed

    @classmethod
    def sanitize_filename(cls, filename: str) -> str:
        """Sanitize filename for safe storage."""
        # Remove path components
        filename = Path(filename).name

        # Remove dangerous characters
        safe_chars = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._- ")
        sanitized = "".join(c if c in safe_chars else "_" for c in filename)

        # Limit length
        if len(sanitized) > 255:
            name, ext = Path(sanitized).stem, Path(sanitized).suffix
            sanitized = name[:255 - len(ext)] + ext

        return sanitized


class AuditLogger:
    """Security audit logging."""

    def __init__(self, log_dir: str = "./logs/audit"):
        self.log_dir = Path(log_dir)
        self.log_dir.mkdir(parents=True, exist_ok=True)
        self.log_file = self.log_dir / f"audit_{datetime.utcnow().strftime('%Y%m%d')}.log"

    def log_event(
        self,
        event_type: str,
        user_id: str = "anonymous",
        resource: str = "",
        action: str = "",
        outcome: str = "success",
        details: dict = None,
        ip_address: str = "",
    ):
        """Log an audit event."""
        entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "event_type": event_type,
            "user_id": user_id,
            "resource": resource,
            "action": action,
            "outcome": outcome,
            "details": details or {},
            "ip_address": ip_address,
        }

        try:
            with open(self.log_file, "a") as f:
                f.write(json.dumps(entry) + "\n")
        except Exception as e:
            logger.error(f"Failed to write audit log: {e}")

    def log_credential_access(self, credential_id: str, user_id: str, action: str, success: bool):
        """Log credential access."""
        self.log_event(
            event_type="credential_access",
            user_id=user_id,
            resource=credential_id,
            action=action,
            outcome="success" if success else "failure",
        )

    def log_generation_request(self, user_id: str, task_type: str, model: str, route: str, success: bool):
        """Log generation request."""
        self.log_event(
            event_type="generation_request",
            user_id=user_id,
            resource=model,
            action=task_type,
            outcome="success" if success else "failure",
            details={"route": route},
        )

    def log_model_upload(self, user_id: str, model_id: str, size_bytes: int, success: bool):
        """Log model upload."""
        self.log_event(
            event_type="model_upload",
            user_id=user_id,
            resource=model_id,
            action="upload",
            outcome="success" if success else "failure",
            details={"size_bytes": size_bytes},
        )

    def log_security_event(self, event_type: str, details: dict, severity: str = "warning"):
        """Log security-relevant event."""
        self.log_event(
            event_type=f"security_{event_type}",
            user_id="system",
            resource="security",
            action=event_type,
            outcome=severity,
            details=details,
        )


class RateLimiter:
    """Simple in-memory rate limiter."""

    def __init__(self):
        self.requests: dict[str, list[float]] = {}

    def check_rate_limit(self, key: str, max_requests: int, window_seconds: int) -> tuple[bool, int]:
        """Check if request is within rate limit.

        Returns: (allowed, remaining_requests)
        """
        now = time.time()
        window_start = now - window_seconds

        if key not in self.requests:
            self.requests[key] = []

        # Clean old entries
        self.requests[key] = [ts for ts in self.requests[key] if ts > window_start]

        current_count = len(self.requests[key])
        if current_count >= max_requests:
            return False, 0

        self.requests[key].append(now)
        return True, max_requests - current_count - 1

    def get_remaining(self, key: str, max_requests: int, window_seconds: int) -> int:
        """Get remaining requests in window."""
        now = time.time()
        window_start = now - window_seconds

        if key not in self.requests:
            return max_requests

        current_count = len([ts for ts in self.requests[key] if ts > window_start])
        return max(0, max_requests - current_count)


class SecurityHeaders:
    """Security headers for HTTP responses."""

    @staticmethod
    def get_headers() -> dict[str, str]:
        """Get recommended security headers."""
        return {
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "X-XSS-Protection": "1; mode=block",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Content-Security-Policy": (
                "default-src 'self'; "
                "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com; "
                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                "font-src 'self' https://fonts.gstatic.com; "
                "img-src 'self' data: https:; "
                "connect-src 'self' ws: wss: https:; "
                "media-src 'self' https:; "
                "worker-src 'self' blob:;"
            ),
            "Permissions-Policy": (
                "accelerometer=(), camera=(), geolocation=(), "
                "gyroscope=(), magnetometer=(), microphone=(), "
                "payment=(), usb=()"
            ),
        }


def generate_csrf_token() -> str:
    """Generate CSRF token."""
    return secrets.token_urlsafe(32)


def verify_csrf_token(token: str, expected: str) -> bool:
    """Verify CSRF token using constant-time comparison."""
    return hmac.compare_digest(token, expected)


def hash_password(password: str, salt: bytes = None) -> tuple[str, str]:
    """Hash a password with salt."""
    if salt is None:
        salt = secrets.token_bytes(16)
    else:
        salt = base64.urlsafe_b64decode(salt)

    pwdhash = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 100000)
    return base64.urlsafe_b64encode(pwdhash).decode(), base64.urlsafe_b64encode(salt).decode()


def verify_password(password: str, hashed: str, salt: str) -> bool:
    """Verify a password against hash."""
    pwdhash, _ = hash_password(password, base64.urlsafe_b64decode(salt))
    return hmac.compare_digest(pwdhash, hashed)