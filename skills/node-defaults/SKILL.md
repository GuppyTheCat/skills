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
- **ESLint.** Follow https://eslint.org/docs/latest/use/getting-started, including the current TypeScript instructions.
- **Prettier.** Follow https://prettier.io/docs/install. Leave formatting to Prettier: use the current `eslint-config-prettier` setup so ESLint and Prettier do not both format.

When the project has no source file yet, add a minimal entry file so the build has an input.

Done when `pnpm install` succeeds and the TypeScript build succeeds.

## Docker

Add or update a Dockerfile and a Compose file that run this application. Follow https://docs.docker.com/guides/nodejs/ for the file shape. That guide shows npm. Use pnpm in the image.

Done when `docker compose up` starts the application.

## Align

Run **Stack** on the existing repository. Run **Docker** only when the repository already has Docker files or the user asks for Docker. The package manager is pnpm, ESLint lints, and Prettier formats. Convert an existing `package-lock.json` or `yarn.lock` with `pnpm import`, then remove it along with any other package manager, linter, or formatter.

Done on the same criteria as those sections, and `pnpm-lock.yaml` is the only lockfile.
