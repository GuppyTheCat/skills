---
name: eslint
description: >-
  ESLint. Use when setting up ESLint, or when ESLint and Prettier would both
  format.
---

# ESLint

An explicit project instruction wins. Silence means the convention below is missing. When ESLint is set up and the convention is absent, write it. When a value is already present, leave it, even if it differs.

Follow https://eslint.org/docs/latest/use/getting-started, including the current TypeScript instructions.

Prettier is the formatter, so follow `prettier`. ESLint uses the current `eslint-config-prettier` setup so ESLint and Prettier do not both format.

Done when ESLint lints, formatting follows `prettier`, and a missing formatter setup uses `eslint-config-prettier`.
