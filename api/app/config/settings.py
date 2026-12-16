"""Settings from environment variables. Secrets are never given real defaults."""
import os
from pathlib import Path

API_DIR = Path(__file__).resolve().parents[2]


class Settings:
    def __init__(self) -> None:
        env = os.environ.get
        self.IS_DEVELOPMENT = env("APP_ENV", "development") == "development"
        self.SECRET_KEY = env("SECRET_KEY", "")
        self.SQLALCHEMY_DATABASE_URI = env("DATABASE_URL") or f"sqlite:///{API_DIR / 'database' / 'stigix.db'}"
        self.ALLOWED_ORIGINS = [o.strip() for o in env("ALLOWED_ORIGINS", "http://localhost:3005").split(",") if o.strip()]
        self.ENQUIRY_WEBHOOK_URL = env("ENQUIRY_WEBHOOK_URL", "")
        self.UPLOAD_DIR = env("UPLOAD_DIR") or str(API_DIR / "database" / "uploads")
        self.CATALOGUE_DIR = env("CATALOGUE_DIR") or str(API_DIR.parent / "web" / "src" / "data")
        self.MAX_CONTENT_LENGTH = 21 * 1024 * 1024
        self.RATE_LIMIT = int(env("RATE_LIMIT", "8"))
        self.JSON_SORT_KEYS = False
