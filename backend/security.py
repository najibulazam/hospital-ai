import base64
import hashlib
import hmac
import logging
import math
import os
import secrets
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

logger = logging.getLogger(__name__)

_SESSION_TOKEN_SECRET = os.getenv("SESSION_TOKEN_SECRET", "").strip()
if not _SESSION_TOKEN_SECRET:
    _SESSION_TOKEN_SECRET = secrets.token_urlsafe(32)
    logger.warning(
        "SESSION_TOKEN_SECRET is not configured. Generated an ephemeral secret; "
        "session tokens will reset when the process restarts."
    )


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max(1, max_requests)
        self.window_seconds = max(1, window_seconds)
        self._requests: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            bucket = self._requests[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= self.max_requests:
                retry_after = max(1, math.ceil(self.window_seconds - (now - bucket[0])))
                return False, retry_after

            bucket.append(now)
            return True, 0


def _rate_from_env(name: str, default: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default

    try:
        return max(1, int(raw))
    except ValueError:
        logger.warning("Invalid %s value: %s. Using default=%s", name, raw, default)
        return default


CREATE_SESSION_RATE_LIMITER = SlidingWindowRateLimiter(
    max_requests=_rate_from_env("RATE_LIMIT_CREATE_PER_MINUTE", 20),
    window_seconds=60,
)
MESSAGE_RATE_LIMITER = SlidingWindowRateLimiter(
    max_requests=_rate_from_env("RATE_LIMIT_MESSAGE_PER_MINUTE", 30),
    window_seconds=60,
)


def get_client_identifier(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for", "")
    if forwarded_for:
        ip = forwarded_for.split(",", maxsplit=1)[0].strip()
    else:
        ip = request.client.host if request.client else "unknown"

    user_agent = request.headers.get("user-agent", "unknown")[:120]
    return f"{ip}:{user_agent}"


def issue_session_token(session_id: str) -> str:
    digest = hmac.new(
        _SESSION_TOKEN_SECRET.encode("utf-8"),
        session_id.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    return base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")


def verify_session_token(session_id: str, provided_token: str) -> bool:
    expected = issue_session_token(session_id)
    return hmac.compare_digest(expected, provided_token.strip())


def enforce_rate_limit(
    limiter: SlidingWindowRateLimiter,
    request: Request,
    scope_label: str,
) -> None:
    allowed, retry_after = limiter.check(get_client_identifier(request))
    if allowed:
        return

    raise HTTPException(
        status_code=429,
        detail=f"Too many {scope_label} requests. Retry in {retry_after} seconds.",
    )