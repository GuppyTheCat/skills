---
name: implement-with-subagents
description: >-
  Implement a plan with subagents. Use when the user says implement with
  subagents, parallel or concurrent subagents, same model, inherit model,
  inherited model, names a model for subagents, or runs
  /implement-with-subagents.
---

# Implement with subagents

Read and follow the `subagent-driven-development` skill for the plan the user attached or named. That skill owns reviews, the progress ledger, and commits. The Plan section says how each task brief is produced.

## Plan

Implement the plan the user attached or named, in the shape they gave it. A checklist, numbered sections, prose steps, and `Task N` headings are all ready to dispatch. Start implementation from that plan. Producing another plan is a separate request.

When the plan has `Task N` headings, `task-brief` extracts each task. For every other shape, this section replaces `task-brief`: write one brief per chunk the plan already uses — a section, a checklist item, or a step group — in plan order, and leave the plan file unchanged. Number those briefs from 1. Later sections call them Task 1, Task 2, and so on.

A locked example and a prose rule that disagree stop the run. Ask which one governs.

## Model

The default `model` for every subagent is `inherit`: implementer, reviewer, fixer, and any subagent a task spawns.

When the user assigns one model to subagents, map that name to a slug in the session's available subagent models and use it on every dispatch.

When the user assigns different models to different roles or tasks, use each assignment only on the dispatches they named. Every dispatch they left unnamed stays `inherit`.

"Same model", "inherit model", and "inherited model" mean `inherit`.

## Concurrency

Dispatch subagents concurrently whenever possible: send every dispatch that does not depend on another pending dispatch in one message. A dispatch waits only for a named reason: it consumes another's output, touches the same files, or shares mutable runtime. This applies to every role: implementers, reviewers, fixers, and any helper subagent a task spawns for exploration, research, or verification.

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

Every task in the plan is complete under `subagent-driven-development`, every dispatch in this run used the model from the Model section, every group of independent dispatches went out in one message, and every batch held only disjoint tasks.

## Recovery

An implementer finishes its commit step (in a batch, the path list in its report) before taking any screenshot. A missing screenshot costs a picture in the report, and the work on disk stays.

When an implementer ends in error or is stopped, and `git status` shows the task diff and the repo's test command is green, the parent commits that diff, writes the report with the screenshots that exist, and dispatches the reviewer. In a batch, the task diff is the changed paths inside the files its brief names, and the parent waits for the batch to return before running the test command.
