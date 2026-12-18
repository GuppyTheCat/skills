---
name: ty
description: >-
  ty. Use when type-checking a Python project with ty.
---

# ty

The type checker for a Python project. An explicit project instruction wins. Silence means ty is missing. When ty is used and it is not a dev dependency, add it through `uv` with `uv add --dev --bounds major ty`. When it is already a direct dependency, leave it.

Follow https://docs.astral.sh/ty/installation/. Check with `uv run ty check`.

Done when `uv run ty check` succeeds.
