---
name: node-defaults
description: >-
  Node defaults. Use when new-project picks Node or TypeScript, or when the
  user asks to align a repo to those defaults.
---

# Node defaults

Decisions for a Node project. Versions and file contents come from each tool's official docs on the day you apply them.

## When it applies

- **New project.** `new-project` runs **Stack** and **Docker** here. If you reached this skill directly for a new project, follow `new-project` instead.
- **Align.** The user explicitly asked to align this repo to these defaults.

On any other task, keep the toolchain the repository already has. This skill is finished.

## Stack

Look each item up while applying it. Record the result in the project.

- **TypeScript.** Latest stable, the npm `latest` dist-tag. Use the `tsconfig` the current Node + TypeScript docs recommend for this kind of project.
- **Node.js.** Current LTS, from https://nodejs.org/en/about/releases. Record it where the current Node and pnpm docs say a project records its runtime.
- **pnpm.** The package manager. Follow https://pnpm.io/installation, including the `packageManager` field. The pnpm lockfile is the project's lockfile.
- **Cooldown.** Before the first `pnpm install`, set `minimumReleaseAge: 10080` in `pnpm-workspace.yaml` (minutes; 10080 is 7 days). Follow https://pnpm.io/settings for that file. Add the key to an existing file and leave every other key, including `packages`, unchanged. Do not add a `packages` field: a missing `packages` field is the root package only. Do not write an `.npmrc` on this path. pnpm does not read these cooldown settings from `.npmrc`.
- **ESLint.** Follow https://eslint.org/docs/latest/use/getting-started, including the current TypeScript instructions.
- **Prettier.** Follow https://prettier.io/docs/install. Leave formatting to Prettier: use the current `eslint-config-prettier` setup so ESLint and Prettier do not both format.

When the project has no source file yet, add a minimal entry file so the build has an input.

Done when `pnpm-workspace.yaml` contains `minimumReleaseAge: 10080`, `pnpm install` succeeds, and the TypeScript build succeeds.

## Docker

Follow the `docker` skill. Done when its done-when check passes.

## Align

Run **Stack** on the existing repository. Run **Docker** only when the repository already has Docker files or the user asks for Docker. The package manager is pnpm, ESLint lints, and Prettier formats. Convert an existing `package-lock.json` or `yarn.lock` with `pnpm import`, then remove it along with any other package manager, linter, or formatter.

Done on the same criteria as those sections, and `pnpm-lock.yaml` is the only lockfile.

## npm

Write a project `.npmrc` only when the project's package manager is npm:

```
min-release-age=7
strict-allow-scripts=true
```

`min-release-age` is days. A pnpm or yarn project does not get this file. **Stack** and **Align** switch the project to pnpm first, so they do not write it.

When npm refuses an install script, ask before adding that package to the allow list (`allow-scripts` / `allowScripts` in the current npm docs). When a release is too new to resolve, leave both settings in place and say so.

Done when a project that uses npm has those two lines in `.npmrc`. **Stack** and **Align** finish without that file.
