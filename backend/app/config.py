"""Central file locations and optional deployment settings."""

import os  # Reads optional configuration from environment variables.
from pathlib import Path  # Resolves paths independently of the terminal's current folder.

# __file__ is this Python file; parents[1] is the backend directory.
BACKEND_DIR = Path(__file__).resolve().parents[1]
# Both résumé files live together, so this is the single editable data location.
DATA_DIR = BACKEND_DIR / "data"
DOCS_DIR = BACKEND_DIR.parent / "docs"
PROFILE_PATH = DATA_DIR / "profile.json"  # Source for the typed JSON API.
RESUME_PATH = DOCS_DIR / "resume.pdf"  # Original PDF, not a regenerated document.
# The production React build is next to backend in the project root.
FRONTEND_DIST = BACKEND_DIR.parent / "frontend" / "dist"
# Optional explicit origin(s) for a separately hosted frontend; no wildcard.
ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")  # Normalize extra spaces and trailing slash.
    for origin in os.getenv("PORTFOLIO_ALLOWED_ORIGINS", "").split(",")
    if origin.strip()  # Ignore empty environment entries.
]
