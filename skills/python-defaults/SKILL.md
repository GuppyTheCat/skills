---
name: python-defaults
description: >-
  Python defaults. Use when new-project picks Python, or when the user asks to
  align a repo to those defaults.
---

# Python defaults

Decisions for a Python project. Versions and file contents come from each tool's official docs on the day you apply them.

## When it applies

- **New project.** `new-project` runs **Stack** and **Docker** here. If you reached this skill directly for a new project, follow `new-project` instead.
- **Align.** The user explicitly asked to align this repo to these defaults.

On any other task, keep the toolchain the repository already has. This skill is finished.

## Stack

Look each item up while applying it. Record the result in the project.

- **uv.** The package manager. Follow https://docs.astral.sh/uv/guides/projects/ for a new project, including where a project records its Python version. The uv lockfile is the project's lockfile.
- **ty.** The type checker, as a dev dependency. Follow https://docs.astral.sh/ty/installation/ for adding it to the project (`uv add --dev ty`). Check with `uv run ty check`.
- **Ruff.** Lint and format, as a dev dependency. Follow https://docs.astral.sh/ruff/installation/ for adding it to the project (`uv add --dev ruff`). Check with `uv run ruff check` and format with `uv run ruff format`.
- **pytest.** Tests and coverage, as dev dependencies. Follow the configuration reference in `python-tests` for the `pyproject.toml` blocks and the dev dependency list. Add one test so the suite is not empty: pytest fails when it collects no tests.

Done when `uv sync`, `uv run ty check`, `uv run ruff check`, `uv run ruff format --check` and `uv run pytest` succeed.

## Docker

Add or update a Dockerfile and a Compose file that run this application. Follow https://docs.docker.com/compose/gettingstarted/ for the file shape. That guide shows pip. Use uv in the image.

Done when `docker compose up` starts the application.

## Align

Run **Stack** on the existing repository. Run **Docker** only when the repository already has Docker files or the user asks for Docker. The package manager is uv, the type checker is ty, and Ruff lints and formats. Remove any other package manager, type checker, linter, or formatter.

Done on the same criteria as those sections.
