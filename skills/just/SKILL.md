---
name: just
description: >-
  Justfiles: use when writing, editing, or reviewing a justfile.
---

# Just

Conventions for a project's justfile. A person runs the recipes; agents keep running uv, pnpm and Compose directly, as `python-code`, `node-defaults` and `docker` say. `just --help` is the syntax reference. Run `just --list` only to check a justfile you are writing.

## When it applies

Writing, editing or reviewing a justfile. When a task touches a justfile only in passing, the lines you change follow these conventions, and you mention the recipes you left alone without changing them.

## Where it lives

- One justfile per command root, beside that directory's `pyproject.toml` or the app's `package.json`.
- A repo-root justfile holds the work run from the root, such as Compose or workspace scripts. A nested package keeps its own justfile, and its recipes stay inside that package.
- When several justfiles exist, edit the one beside the project being changed.
- `just` already runs each recipe from the justfile's directory. Leave `working-directory` unset. Add `[no-cd]` only when a recipe must run in the caller's directory.

## Shape

- The first recipe is `default`, with the body `@just --list --unsorted`. Plain `just --list` sorts alphabetically and hides the order below.
- Recipe order in the file: `default`, then `sync` or `install`, then `dev` and `stop`, then `lint`, `lint-fix`, `format`, `format-fix`, `typecheck`, `test`, then project-specific recipes. A plain name only checks; its `-fix` twin changes files. An optional `check` depends on the check recipes and sits right after them.
- Include a standard recipe only when the project has that action. Other recipes (deploy, tunnels, one-off scripts) stay, and follow the same shape.
- Leave the shell and dotenv on just's defaults: no `set shell`, no `set dotenv-load`.
- A body is one line. A recipe that branches or runs several commands is a shebang recipe that starts with `#!/usr/bin/env bash` and `set -euo pipefail`.
- Write a `#` comment above a recipe only when its name is not enough; `just --list` shows that comment.
- An alias is optional; the full recipe name is the canonical one. A helper that is not a task is `[private]`.
- A recipe that forwards arguments is `[positional-arguments]` and passes `"$@"`. `{{args}}` is re-split by the shell, so `just test -k "not slow"` would reach the tool as three words.

## Recipe bodies

### Python

The commands match `python-code`, and `typecheck` matches `python-defaults`:

```just
default:
    @just --list --unsorted

sync:
    uv sync --all-groups

lint:
    uv run ruff check

lint-fix:
    uv run ruff check --fix

format:
    uv run ruff format --check

format-fix:
    uv run ruff format

typecheck:
    uv run ty check

[positional-arguments]
test *args:
    uv run pytest "$@"
```

`lint-fix` never adds `--exit-zero`, so remaining errors still fail it.

### Node

`install` is `pnpm install`. Every other recipe calls `pnpm run <script>`. The recipe keeps the standard name when the script is spelled differently: `typecheck` runs `pnpm run type-check` when that is the script.

### Another runtime

The body is the command from that runtime's getting-started docs, under the standard name when the action matches one.

### Dev Compose stack

`.env` selects the dev stack through `COMPOSE_FILE`, as the `docker` skill sets up:

```just
dev:
    docker compose up --build

stop:
    docker compose down
```

## README

When the task adds a justfile, the project README shows the `just` recipes for the actions it already tells a person how to run. Changing a recipe updates the README only when the command written there is now stale.

## Done when

- `just --list` exits 0 in the justfile's directory.
- Every action the project has is a recipe under its standard name.
- The README rule above holds.
