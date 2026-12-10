---
name: git-commits
description: >-
  Commit messages: use when writing, amending or reviewing a commit message,
  unless the repo documents its own convention.
---

# Commit messages

Use Conventional Commits. A convention the repo documents in AGENTS.md, CONTRIBUTING or a repo skill takes precedence. Never rewrite pushed history to fix an old message.

## Subject

```
type: Summary
type(scope): Summary
type!: Summary
type(scope)!: Summary
```

- **Type.** Exactly one of `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`, `perf`, `build`, `ci`, `revert`. New behavior is `feat`.
- **Scope.** Optional. Name one package or module directory the commit changes, e.g. `just`. Leave the scope out when the change spans the repo.
- **Breaking change.** Put `!` after the type or scope and explain what breaks in the body. Do not add a `BREAKING CHANGE:` footer.
- **Summary.** English, imperative, starts with a capital letter, no trailing period. The whole subject line is at most 72 characters.
  - For `feat` and `fix`, describe what a user can now do or see: `Let a manager cancel a waiting order`.
  - For other types, describe the code change: `Extract the token refresh job`.

## Body

The default is a subject line alone. Add a body only when the reason or a consequence isn't obvious from the subject: one or two plain English sentences, separated from the subject by a blank line. A body is prose only, with no lists or trailers.

## Examples

```
feat(just): Add a recipe for lint
fix: Retry API calls on timeout
perf(search): Cache compiled query patterns
ci: Run tests on pull requests
docs: Explain the install command in the README
```

With a body:

```
refactor!: Drop the v1 config loader

Configs in the v1 format no longer load; convert them with the migrate command first.
```

Corrections:

| Written | Corrected |
| --- | --- |
| `feature: Add export` | `feat: Let users export reports as CSV` |
| `fix: retry api calls.` | `fix: Retry API calls on timeout` |
| `Update Dockerfile` | `build: Pin the base image to Python 3.13` |
| `refactor: Remove v1 loader` + `BREAKING CHANGE:` footer | `refactor!: Drop the v1 config loader` with the reason in the body |
| `feat(api, cli): Add tokens` | `feat: Add API tokens` |
