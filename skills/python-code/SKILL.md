---
name: python-code
description: >-
  Python code: use when writing or editing Python modules or imports, or
  running tests, lint or dependency commands in a uv project.
---

# Python code

Conventions for Python modules and the uv workflow around them. Tests have their own conventions in `python-tests`.

## Precedence

The repository's own conventions win. Before applying a rule below, check the repository's agent instructions (`AGENTS.md`, `CLAUDE.md`, rule folders) and its tool config (`pyproject.toml`, Ruff settings). Apply this skill only where they say nothing.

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

- Add a runtime dependency with `uv add <package>` and a dev dependency with `uv add --dev <package>`.
- After editing version constraints in `pyproject.toml` by hand, run `uv lock`.
- Commit `pyproject.toml` and `uv.lock` together whenever dependencies change.
- When a project has a `pyproject.toml` but no `uv.lock`, run `uv lock` the first time you need the environment, and commit the new lockfile with your change.
