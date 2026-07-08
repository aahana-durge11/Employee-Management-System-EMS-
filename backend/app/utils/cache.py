"""Thin optional-Redis caching layer.

If Redis is unreachable (or CACHE_ENABLED=False) every call degrades to a
no-op / cache-miss so the app keeps working without Redis installed --
this mirrors how caching should always be an optimization, never a
hard dependency.
"""
import json
import logging
from functools import wraps
from typing import Any, Callable

from app.core.config import settings

logger = logging.getLogger(__name__)

_redis_client = None
_redis_available = False

if settings.CACHE_ENABLED:
    try:
        import redis

        _redis_client = redis.from_url(settings.REDIS_URL, socket_connect_timeout=1)
        _redis_client.ping()
        _redis_available = True
    except Exception as exc:  # pragma: no cover - environment dependent
        logger.warning("Redis cache unavailable, continuing without it: %s", exc)
        _redis_client = None
        _redis_available = False


def cache_get(key: str) -> Any | None:
    if not _redis_available:
        return None
    try:
        raw = _redis_client.get(key)
        return json.loads(raw) if raw else None
    except Exception:  # pragma: no cover
        return None


def cache_set(key: str, value: Any, ttl: int | None = None) -> None:
    if not _redis_available:
        return
    try:
        _redis_client.setex(key, ttl or settings.CACHE_TTL_SECONDS, json.dumps(value, default=str))
    except Exception:  # pragma: no cover
        pass


def cache_delete_prefix(prefix: str) -> None:
    if not _redis_available:
        return
    try:
        for key in _redis_client.scan_iter(f"{prefix}*"):
            _redis_client.delete(key)
    except Exception:  # pragma: no cover
        pass


def cached(key_builder: Callable[..., str], ttl: int | None = None):
    """Decorator that caches a function's JSON-serializable return value in Redis."""

    def decorator(func: Callable):
        @wraps(func)
        def wrapper(*args, **kwargs):
            key = key_builder(*args, **kwargs)
            hit = cache_get(key)
            if hit is not None:
                return hit
            result = func(*args, **kwargs)
            cache_set(key, result, ttl)
            return result

        return wrapper

    return decorator
