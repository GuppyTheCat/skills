---
name: python-defaults
description: >-
  Use when new-project picks Python, when writing a plan that adds a Python
  project, or when the user asks to align a repo to those defaults.
---

# Python defaults

Decisions for a Python project. Tool configuration comes from each tool's official docs on the day you apply them. uv writes each direct dependency's version constraint.

## When it applies

- **New project.** `new-project` runs **Stack** and **Docker** here. If you reached this skill directly for a new project, follow `new-project` instead.
- **Plan.** You are writing an implementation plan that adds a Python project. Follow **Plan**. The plan is the only artifact this branch writes.
- **Align.** The user explicitly asked to align this repo to these defaults.

On any other task, keep the toolchain the repository already has. This skill is finished.

## Stack

Look each item up while applying it. Record the result in the project.

- **uv.** The package manager. Follow `uv`.
- **ty.** The type checker, as a dev dependency. Follow https://docs.astral.sh/ty/installation/ for adding it to the project (`uv add --dev --bounds major ty`). Check with `uv run ty check`.
- **Ruff.** Lint and format, as a dev dependency. Add it through `uv` (`uv add --dev --bounds major ruff`). Follow `ruff`.
- **pytest.** Tests and coverage, as dev dependencies. Follow the configuration reference in `python-tests` for the `pyproject.toml` blocks and the dev dependency list. Add one test so the suite is not empty: pytest fails when it collects no tests.
- When the project gains the settings loader in `python-code`, add `pydantic-settings` with `uv add --bounds major pydantic-settings` and follow **Settings** there.

Done when the `uv` and `ruff` done-when checks pass, and `uv run ty check` and `uv run pytest` succeed.

## Plan

`writing-plans` asks for version floors copied from this spec. Copy **Floor** from `uv`, plus the dev packages named in **Stack** and in `python-tests`. Each package is a bare name.

Done when the plan contains that floor and those packages.

## Docker

Follow the `docker` skill. Done when its done-when check passes.

## Align

Switch the toolchain to the tools in **Stack**: uv, ty, and Ruff. Run **Docker** only when the repository already has Docker files or the user asks for Docker. Remove any other package manager, type checker, linter, or formatter. Add a missing default tool with `uv add --dev --bounds major`. Leave a tool that is already a direct dependency, and every existing bound, as they are. Follow `uv` and `ruff`.

Done when uv, ty, and Ruff are the project's tools, any other package manager, type checker, linter, or formatter is gone, every dependency bound that was already present is unchanged, and the `uv` and `ruff` done-when checks pass.
