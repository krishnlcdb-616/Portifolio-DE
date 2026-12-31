# Optional: production package that runs FastAPI and serves the compiled React frontend.
FROM node:24-bookworm-slim AS frontend-build
# Work in a dedicated directory for dependency installation and compilation.
WORKDIR /src/frontend
# Copy manifests first to let Docker reuse cached dependencies.
COPY frontend/package.json frontend/package-lock.json ./
# Install exactly the versions recorded in the lock file.
RUN npm ci
# Add React source, HTML, CSS, configuration and public assets.
COPY frontend/ ./
# Build the live-API mode, rather than the GitHub Pages static mode.
RUN npm run build

# The final container needs Python, not Node, because React is already built.
FROM python:3.12-slim
# Keep application files together under /srv.
WORKDIR /srv
# Disable Python bytecode caches and buffer-free logs in a container.
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
# Install backend dependencies.
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
# Copy FastAPI code and the original source profile/PDF.
COPY backend/ ./backend/

COPY docs/resume.pdf ./docs/resume.pdf
COPY backend/data/profile.json ./backend/data/profile.json
# Copy only compiled frontend artifacts from the first stage.
COPY --from=frontend-build /src/frontend/dist ./frontend/dist
# The API and built frontend are exposed together on port 8000.
EXPOSE 8000
# Uvicorn runs the FastAPI application and serves React from the built dist folder.
CMD ["uvicorn", "app.main:app", "--app-dir", "backend", "--host", "0.0.0.0", "--port", "8000"]
