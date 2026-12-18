---
name: ruff
description: >-
  Ruff. Use when linting or formatting a Python project with ruff.
---

# Ruff

An explicit project instruction wins.

Lint with `uv run ruff check` and format with `uv run ruff format`. Check formatting without writing files with `uv run ruff format --check`. Never add `--exit-zero`: it hides the findings the command exists to report. This applies whenever ruff is run.

Done when the ruff command you ran is one of those three and does not pass `--exit-zero`.
