"""Shared by the browser tests. STIGIX_URL is the running site; pictures go to tests/output (git-ignored)."""
import os
from pathlib import Path
BASE = os.environ.get("STIGIX_URL", "http://localhost:3005")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tests" / "output"
OUT.mkdir(exist_ok=True)
# software WebGL, so the 3D tests also run on machines without a graphics card
GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
