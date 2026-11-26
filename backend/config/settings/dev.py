"""Development settings."""

from .base import *  # noqa: F401,F403  (settings modules re-export the base)
from .base import env

DEBUG = True

ALLOWED_HOSTS = [
    host.strip()
    for host in (env("DJANGO_ALLOWED_HOSTS") or "localhost,127.0.0.1,[::1]").split(",")
    if host.strip()
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Show the debug toolbar / runserver diagnostics nicely during development.
INTERNAL_IPS = ["127.0.0.1", "[::1]"]
