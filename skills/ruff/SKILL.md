---
name: ruff
description: >-
  Ruff. Use when linting, formatting, or configuring lint rules in a Python
  project with ruff.
---

# Ruff

An explicit project instruction wins.

## Running

Lint with `uv run ruff check` and format with `uv run ruff format`. Check formatting without writing files with `uv run ruff format --check`. Never add `--exit-zero`: it hides the findings the command exists to report. This applies whenever ruff is run.

## Configuration

When creating or updating a Ruff lint config (for example, in `pyproject.toml` or `ruff.toml`, including when aligning an existing project's Ruff config), enable `PLC0415` (`import-outside-top-level`) on top of Ruff's defaults:

```toml
[tool.ruff.lint]
extend-select = ["PLC0415"]
```

Do not use `select = ["PLC0415"]`, which replaces Ruff's default rule set. If the config already defines `select`, add `"PLC0415"` to that list instead. Do not edit Ruff config during an ordinary lint or format run.

When a local import qualifies under an allowed exception (breaking an import cycle or loading an optional dependency), suppress only that line with `# noqa: PLC0415` and a brief reason. Do not disable `PLC0415` globally or through `per-file-ignores`.

Done when any ruff command you ran is one of those three without `--exit-zero`, and any Ruff config you created or updated enables `PLC0415` (via `extend-select`, or inside its existing `select`).
