"""Settings, read from environment variables or backend/.env."""

import os
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"


def _read_env_file() -> dict[str, str]:
    env_path = BACKEND_DIR / ".env"
    values: dict[str, str] = {}
    if not env_path.exists():
        return values
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip()
    return values


_FILE_ENV = _read_env_file()


def get_setting(name: str, default: str | None = None) -> str | None:
    return os.environ.get(name) or _FILE_ENV.get(name) or default


DATABASE_PATH = Path(get_setting("VOLTSHOP_DB_PATH", str(DATA_DIR / "voltshop.db")))

# `npm run setup` writes a random key to backend/.env. Without one, a temporary key is
# generated, which signs everyone out whenever the server restarts.
SECRET_KEY = get_setting("VOLTSHOP_SECRET_KEY") or secrets.token_urlsafe(32)

TOKEN_TTL_MINUTES = int(get_setting("VOLTSHOP_TOKEN_TTL_MINUTES", "480") or "480")
