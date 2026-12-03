---
name: skill-craft
description: >-
  Skill authoring: use when writing a SKILL.md, fixing trigger misses or bad
  skill guidance, trimming skill descriptions, or validating a skills repo.
---

# Skill craft

A practical checklist and validator for authoring agent skills. Use `writing-for-agents` for general agent-document principles (context pointers, progressive disclosure, leading words, pruning) and `writing-skills` for TDD pressure-testing. This skill covers the recurring failure modes that slip past general guidance.

## Descriptions: symptoms over diagnoses

An agent reads `description` before it knows the root cause. Name the observable task, command, or error message — not the post-mortem cause you only discover after fixing the bug. Never summarize the skill's workflow in `description`, or agents will follow the summary and skip reading the body.

- **Before (diagnosis):** `Use when a plugin assigns globalThis.$fetch or a test tsconfig inherits an exclude.`
- **After (symptoms):** `Use when Nuxt 4 useFetch ignores plugin headers/retries or test typechecks drop test files.`

## Description budget and front-loading

- **Hard limit: 1,024 chars.** The Agent Skills spec, GitHub Copilot CLI, Cline, and the Claude API reject skills above 1,024 characters.
- **Target: <= 250 chars.** Shared catalog budgets in Claude Code, Codex, and Cursor shrink or drop verbose catalogs.
- **Front-load the first ~150 chars.** Put `Use when...` and the highest-signal symptoms at the start so dynamic truncation in Cursor or Codex keeps discovery keywords intact.

## No boilerplate cross-skill noise

Omit setup cross-references that do not belong to the skill's job (for example, `A new project follows node-defaults.` in a troubleshooting skill). Reference another skill only on a branch that genuinely delegates to it, and refer to it by name (`` `writing-plans` ``), never by `@` import or local file link.

## Actionable fixes over compressed riddles

State the exact field, command, or path rule an agent needs on first read. A compressed hint forces guessing and wrong fixes.

- **Before (riddle):** `Hook gets h3 1 statusCode. Copy generated tsconfig and override alias. Recreate volume when init script changes.`
- **After (actionable):** Name the exact runtime fields (`event.node.res.statusCode` vs `event.res.status`), state where the copied file must live so relative `paths` stay valid, lead with non-destructive fixes (`CREATE DATABASE` via `psql`) before warning that recreating a volume wipes all data, and include recovery commands when a prerequisite is down (cleaning root-owned bind mounts with a one-shot container when the dev container is stopped).

## Structure, jargon, and forward references

- **Introduce artifacts before referencing them.** Define generated files, helper scripts, or config names in the section where they first appear.
- **Replace vague shorthand with plain terms.** Say `dependency injection` or `pass the client into the module` instead of undefined shorthand like `seam`.
- **Keep one topic per heading.** Split multi-concern paragraphs into short, scannable sections so an agent looking up one failure mode finds it immediately.

## Portability and catalog sync

- **No machine-local paths or private names.** Strip `file://` URIs, `/home/<user>/`, `/Users/<user>/`, Windows drive paths, and repo- or client-specific identifiers from examples and prose.
- **Keep `README.md` synced.** In a skills repository with a catalog `README.md`, each skill's catalog description must match its `SKILL.md` frontmatter `description` verbatim.

## Validate before finishing

1. **Static checks.** Run the bundled zero-dependency validator (`--help` lists all options):

   ```bash
   node <this skill>/scripts/check-skill.mjs <skill-or-skills-dir> --readme README.md --forbid <private-term>
   ```

   Done when the command exits 0 with zero errors and zero warnings.
2. **Trigger check.** Give a fresh subagent realistic symptom prompts against both full descriptions and 150-char truncated prefixes. Confirm the right skill is selected from symptoms alone.
3. **Behavior check.** Run an A/B pressure test (baseline without the skill vs. with the skill) per `writing-skills` to confirm the guidance changes agent decisions rather than restating defaults.
