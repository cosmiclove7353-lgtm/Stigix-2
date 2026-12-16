"""Upload checks by content, not by the name or type the browser claims."""
import uuid
from pathlib import Path

MAX_FILES = 4
MAX_BYTES = 5 * 1024 * 1024
EXTENSIONS = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf"}


def real_type(data: bytes) -> str | None:
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data.startswith(b"%PDF"):
        return "application/pdf"
    return None


def store(data: bytes, content_type: str, folder: str) -> str:
    """Save under a random name. The customer's filename is never used on disk."""
    path = Path(folder)
    path.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}.{EXTENSIONS[content_type]}"
    (path / name).write_bytes(data)
    return name
