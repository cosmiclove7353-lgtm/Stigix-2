"""Origin check, response headers, rate limit and staff access."""
import time
from collections import defaultdict, deque
from functools import wraps
from urllib.parse import urlsplit

from flask import Flask, abort, current_app, g, request


def register_security(app: Flask) -> None:
    app.extensions["rate_hits"] = defaultdict(deque)

    @app.before_request
    def check_origin():
        origin = request.headers.get("Origin")
        if request.method in ("GET", "HEAD", "OPTIONS") or not origin:
            return
        allowed = {urlsplit(o).netloc for o in app.config["ALLOWED_ORIGINS"]}
        if urlsplit(origin).netloc not in allowed:
            abort(403, "This form can only be sent from the STIGIX website.")

    @app.after_request
    def headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Cache-Control"] = response.headers.get("Cache-Control", "no-store")
        return response


def rate_limited(view):
    """Per-process limit by client address. Use a shared store when running several workers."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        hits = current_app.extensions["rate_hits"]
        if len(hits) > 5000:
            hits.clear()
        queue, now = hits[(view.__name__, request.remote_addr)], time.monotonic()
        while queue and now - queue[0] > 600:
            queue.popleft()
        if len(queue) >= current_app.config["RATE_LIMIT"]:
            abort(429, "Too many requests. Wait a few minutes and try again.")
        queue.append(now)
        return view(*args, **kwargs)

    return wrapper


def staff_only(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        from app.services.auth import staff_from_token

        scheme, _, token = request.headers.get("Authorization", "").partition(" ")
        g.staff = staff_from_token(token) if scheme.lower() == "bearer" else None
        if not g.staff:
            abort(401, "Sign in to see this.")
        return view(*args, **kwargs)

    return wrapper
