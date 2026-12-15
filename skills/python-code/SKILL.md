---
name: python-code
description: >-
  Python code: use when writing or editing Python modules, imports, or
  settings from the environment or a .env file, or running tests, lint or
  dependency commands in a uv project.
---

# Python code

Conventions for Python modules and the uv workflow around them. Tests have their own conventions in `python-tests`.

## Precedence

The repository's own conventions win. Before applying a rule below, check the repository's agent instructions (`AGENTS.md`, `CLAUDE.md`, rule folders) and its tool config (`pyproject.toml`, Ruff settings). Apply this skill only where they say nothing.

## Settings

When adding configuration read from the environment or a `.env` file, read it with one frozen `BaseSettings` class per `env_prefix`. A repository that already has a settings loader keeps it.

`SettingsConfigDict` sets `env_prefix`, `env_file_encoding="utf-8"`, `extra="ignore"`, and `frozen=True`. The loader owns the file. `model_config` does not set `env_file`. The loader takes `env_file: Path | None`. The default is the `.env` beside `pyproject.toml`. `None` skips that file. Pass `_env_file` only when the path is a file.

Strip each required `str`. An empty result fails validation. A field with a default stays optional. Turn `ValidationError` into one project exception. The message is `missing` when every error has type `missing`, otherwise `invalid`, then the variable names: `env_prefix` plus the field name, uppercased, joined with `, `.

A second prefix is a second class. The loader builds every class with the same file.

Add `pydantic-settings` with `uv add --bounds major pydantic-settings` the first time this loader appears.

```python
from pathlib import Path

from pydantic import ValidationError, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class SettingsError(Exception):
    pass


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="APP_",
        env_file_encoding="utf-8",
        extra="ignore",
        frozen=True,
    )

    token: str

    @field_validator("token")
    @classmethod
    def strip_required(cls, value: str) -> str:
        stripped = value.strip()
        if stripped == "":
            raise ValueError("empty")
        return stripped


def _dotenv_beside_pyproject() -> Path:
    directory = Path(__file__).resolve().parent
    for candidate in (directory, *directory.parents):
        if (candidate / "pyproject.toml").is_file():
            return candidate / ".env"
    return directory / ".env"


def load_settings(env_file: Path | None = _dotenv_beside_pyproject()) -> Settings:
    file_kwargs: dict[str, Path] = {}
    if env_file is not None and env_file.is_file():
        file_kwargs["_env_file"] = env_file
    try:
        return Settings(**file_kwargs)
    except ValidationError as exc:
        prefix = str(Settings.model_config["env_prefix"])
        errors = exc.errors()
        names = ", ".join(f"{prefix}{error['loc'][0]}".upper() for error in errors)
        kind = "missing" if all(error["type"] == "missing" for error in errors) else "invalid"
        raise SettingsError(f"{kind} {names}") from exc
```

## Imports

- Put runtime imports at the top of the module.
- Put imports that only type hints need under `if TYPE_CHECKING:`. That block counts as a top-level import.
- Import inside a function, method or class body only to break an import cycle, or to load an optional or heavy dependency on the one code path that needs it. Convenience is not a reason, and a name already imported at module level is never imported again inside a function.

```python
from typing import TYPE_CHECKING

from mypackage.service import Service

if TYPE_CHECKING:
    from mypackage.domain import User


def handle(user: "User") -> None:
    Service().run(user)
```

## uv

### Working directory

Run uv from the directory that holds the project's `pyproject.toml`. A repository can hold several uv projects with no shared workspace, each with its own `pyproject.toml` and `uv.lock`; running uv from the repository root then uses the wrong environment or none.

### Environment and tools

- Set up or refresh the environment with `uv sync --all-groups`. It installs the runtime dependencies and every dependency group, dev included.
- Run every tool through `uv run` so it uses the project's locked environment: `uv run pytest`, `uv run coverage run -m pytest`, `uv run ruff check`.
- Lint with `uv run ruff check` and format with `uv run ruff format`. Check formatting without writing files with `uv run ruff format --check`. Do not add `--exit-zero`: it hides the findings the command exists to report.

### Dependencies

- Add a runtime dependency with `uv add --bounds major <package>`.
- Add a dev dependency with `uv add --dev --bounds major <package>`.
- Remove a direct dependency with `uv remove <package>`.
- Commit `pyproject.toml` and `uv.lock` together whenever dependencies change.
- When a project has a `pyproject.toml` but no `uv.lock`, run `uv lock` the first time you need the environment, and commit the new lockfile with your change.
