---
name: uv
description: >-
  uv. Use when the project's package manager is uv, or when adding, locking,
  syncing, or running commands with uv.
---

# uv

The package manager for a Python project. An explicit project instruction wins. Silence means a convention below is missing. When uv is used and a convention is absent, write it. When a value is already present, leave it, even if it differs. `uv sync --locked` does not write it.

## Project

Follow https://docs.astral.sh/uv/guides/projects/ for a new project, including where a project records its Python version. The uv lockfile is the project's lockfile.

Run uv from the directory that holds the project's `pyproject.toml`. A repository can hold several uv projects with no shared workspace, each with its own `pyproject.toml` and `uv.lock`; running uv from the repository root then uses the wrong environment or none.

## Bounds

Set `add-bounds = "major"` under `[tool.uv]`. Add a runtime package with `uv add --bounds major <package>` and a dev package with `uv add --dev --bounds major <package>`. The argument is the package name.

## Cooldown

Set `exclude-newer = "7 days"` under `[tool.uv]`, beside `add-bounds = "major"`. If the project already has a `uv.toml` next to `pyproject.toml`, set `exclude-newer` there instead: a sibling `uv.toml` replaces `[tool.uv]`. Do not create a second config file. Leave every other key as it is. When a resolve fails because a release is inside the window, leave the setting and say so.

## Environment

- Set up or refresh the environment with `uv sync --all-groups`. It installs the runtime dependencies and every dependency group, dev included.
- Run every tool through `uv run` so it uses the project's locked environment.

## Dependencies

- Remove a direct dependency with `uv remove <package>`.
- Commit `pyproject.toml` and `uv.lock` together whenever dependencies change.
- When a project has a `pyproject.toml` but no `uv.lock`, run `uv lock` the first time you need the environment, and commit the new lockfile with your change.

## Floor

A plan that adds a Python project copies **Bounds** and **Cooldown**, including the `uv add --bounds major` commands. Each package is a bare name. The implementer runs those commands, and uv writes the constraint.

Done when a missing `add-bounds` is `"major"`, a missing `exclude-newer` is `"7 days"`, any value that was already present is unchanged, and the uv command you ran succeeds. A plan is done when it contains that floor.
