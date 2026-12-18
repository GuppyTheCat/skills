---
name: pnpm
description: >-
  pnpm. Use when the project's package manager is pnpm, or when installing,
  adding, or locking dependencies with pnpm.
---

# pnpm

The package manager for a Node project. An explicit project instruction wins. Silence means the convention below is missing. When pnpm is used and the convention is absent, write it. When a value is already present, leave it, even if it differs. `pnpm install --frozen-lockfile` does not write it.

## Install

Follow https://pnpm.io/installation, including the `packageManager` field. The pnpm lockfile is the project's lockfile.

## Cooldown

Set `minimumReleaseAge: 10080` in `pnpm-workspace.yaml` (minutes; 10080 is 7 days). Follow https://pnpm.io/settings for that file. Add the key to an existing file and leave every other key, including `packages`, unchanged. Do not add a `packages` field: a missing `packages` field is the root package only. Do not write an `.npmrc` for this setting. pnpm does not read these cooldown settings from `.npmrc`.

Done when a missing `minimumReleaseAge` is `10080`, a value that was already present is unchanged, and `pnpm install` succeeds.
