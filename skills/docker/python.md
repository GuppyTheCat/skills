# Python images

## uv

Follow uv's official Docker pattern in the shared base:

```dockerfile
FROM python:<minor>-slim-<distro> AS base
COPY --from=ghcr.io/astral-sh/uv:<exact> /uv /uvx /bin/
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
WORKDIR /app
```

`UV_LINK_MODE=copy` silences the hardlink warning across the cache mount, and `UV_PYTHON_DOWNLOADS=0` keeps the image's Python, so the virtual environment works in `runtime`.

## Install in two steps

Dependencies first, so a code change reuses the dependency layer:

```dockerfile
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
    uv sync --locked --no-install-project
COPY . .
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked
```

## `builder` and `dev`

Set `ENV UV_NO_DEV=1` in `builder` only. `ENV` carries into every stage built from that stage, so a `dev` stage that inherits it loses pytest and Ruff.

## `runtime`

- Start from `python:<same minor>-slim-<same distro>`: the virtual environment links to that interpreter path.
- Copy `/app` from `builder`, put `/app/.venv/bin` on `PATH`, and set `PYTHONUNBUFFERED=1` so logs reach `docker compose logs` at once.
- Install system packages with `apt-get install --no-install-recommends`.
- Create an unprivileged user and switch to it:

  ```dockerfile
  RUN useradd --system --uid 1001 app
  USER app
  ```

## Compose

- `deps` runs `command: uv sync --locked`. The app calls binaries from `.venv/bin` directly, so `uv run` never syncs at start.
- Bind the server to `0.0.0.0`: `.venv/bin/uvicorn app.main:app --host 0.0.0.0` or `.venv/bin/gunicorn --bind 0.0.0.0:8000 ...`. Both default to `127.0.0.1`, which the published port cannot reach.
- Healthcheck with the standard library:

  ```yaml
  healthcheck:
    test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')"]
  ```
