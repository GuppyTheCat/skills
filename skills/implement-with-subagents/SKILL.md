---
name: implement-with-subagents
description: >-
  Execute a written implementation plan by dispatching one subagent per task.
  Subagents inherit the session model unless the user assigns another model
  or models. Use when the user says implement with subagents, same model,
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

## Done

Every task in the plan is complete under `subagent-driven-development`, and every dispatch in this run used the model from the Model section.

## Recovery

An implementer commits the green task before taking any screenshot. A missing screenshot costs a picture in the report, and the committed work stays.

When an implementer ends in error or is stopped, and `git status` shows the task diff and the repo's test command is green, the parent commits that diff, writes the report with the screenshots that exist, and dispatches the reviewer.
