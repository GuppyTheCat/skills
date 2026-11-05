---
name: implement-with-subagents
description: >-
  Execute a written implementation plan by dispatching one subagent per task,
  running independent tasks in parallel. Subagents inherit the session model
  unless the user assigns another model or models. Use when the user says implement with subagents, same model,
  inherit model, inherited model, or names a model for subagents, or runs
  /implement-with-subagents.
---

# Implement with subagents

Read and follow the `subagent-driven-development` skill for the plan the user attached or named. That skill owns task briefs, reviews, the progress ledger, and commits.

## Plan shape

The plan uses `### Task N:` headings, the shape [`writing-plans`](file:///home/guppy/.cursor/plugins/cache/cursor-public/superpowers/d884ae04edebef577e82ff7c4e143debd0bbec99/skills/writing-plans/SKILL.md) and `task-brief` share. When `task-brief` finds no `Task N` heading, rewrite the plan into that shape before the first dispatch.

A locked example and a prose rule that disagree stop the run. Ask which one governs.

## Model

The default `model` for every subagent is `inherit`: implementer, reviewer, fixer, and any subagent a task spawns.

When the user assigns one model to subagents, map that name to a slug in the session's available subagent models and use it on every dispatch.

When the user assigns different models to different roles or tasks, use each assignment only on the dispatches they named. Every dispatch they left unnamed stays `inherit`.

"Same model", "inherit model", and "inherited model" mean `inherit`.

## Parallel batches

This section replaces the `subagent-driven-development` red flag against parallel implementers. Run tasks in parallel whenever they are **disjoint**:

- Their file sets do not overlap, counting shared registries (barrel exports, route tables, i18n files), lockfiles, and generated files.
- Neither task consumes the other's output: a type, interface, migration, or anything the plan orders as earlier.
- Their commands share no mutable runtime: a port, a database, a dependency install, a migration run.

Before Task 1, group the remaining tasks into batches of mutually disjoint tasks, keeping plan order between batches. A task you cannot prove disjoint runs alone. Dispatch every implementer of a batch in one message.

Inside a batch, the working tree is shared:

- The implementer runs only the tests covering its own files, skips its commit step, and lists every path it changed in its report.
- When the whole batch returns, the parent commits each task's paths as its own commit, in plan order, recording each task's BASE and HEAD. Then the parent runs the full suite once and dispatches every task's reviewer in one message.
- Fixers follow the same rules. Fixers for disjoint tasks run together.

Reviewers only read their package files, so reviews always run in parallel.

## Done

Every task in the plan is complete under `subagent-driven-development`, every dispatch in this run used the model from the Model section, and every batch held only disjoint tasks.

## Recovery

An implementer finishes its commit step (in a batch, the path list in its report) before taking any screenshot. A missing screenshot costs a picture in the report, and the work on disk stays.

When an implementer ends in error or is stopped, and `git status` shows the task diff and the repo's test command is green, the parent commits that diff, writes the report with the screenshots that exist, and dispatches the reviewer. In a batch, the task diff is the changed paths inside the files its brief names, and the parent waits for the batch to return before running the test command.
