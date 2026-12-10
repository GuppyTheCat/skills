---
name: new-project
description: >-
  New projects. Use when creating a project or repository in any language.
---

# New project

The entry point for a new project. It asks the shared questions once, runs the runtime skill's sections, and writes what every project needs.

## When it applies

The user is creating a new project. When a more specific skill such as `telegram-bots` covers the request, start there; it sends you back here and names itself as the **caller**. A skill that only redirects here, such as `node-defaults`, is not a caller. Aligning an existing repository goes to `node-defaults` or `python-defaults`.

On any other task, this skill is finished.

## Questions

In one message, ask whatever this conversation has not answered yet:

- The runtime: Node, Python, or something else. Skip this when the user named it or the caller fixed it.
- Whether they need Docker and Docker Compose for this project.

Wait for the answers.

Done when both answers are known.

## Stack

- **Node or TypeScript.** Run **Stack** in `node-defaults`.
- **Python.** Run **Stack** in `python-defaults`.
- **Another runtime.** Follow that runtime's official getting-started docs.

Done when the runtime skill's Stack criteria pass. For another runtime, done when the project installs and runs on that toolchain.

## Git

If the directory is not inside a git repository yet, run `git init`. Make sure a `.gitignore` exists that covers the runtime (start from https://github.com/github/gitignore) and `.env`. Stack tools such as `uv init` may already have created the repository and a `.gitignore`; add `.env` to it when it is missing.

Done when the directory is a git repository and `git check-ignore .env` succeeds.

## Caller

When a caller skill sent you here, return to it now and finish its sections. Then continue below.

Done when the caller's sections are done, or there is no caller.

## Environment

Add or update `.env.example` so it lists every environment variable the code reads, each with an empty or safe sample value. When Docker is yes, it also carries `COMPOSE_FILE` as the `docker` skill describes. When the code reads none and Docker is no, add no file.

Done when every environment variable the code reads appears in `.env.example`, plus `COMPOSE_FILE` when Docker is yes.

## Docker

- **Yes.** Every runtime follows the `docker` skill, through **Docker** in the runtime skill. Another runtime also follows the official Docker guide for that language at https://docs.docker.com/guides/.
- **No.** Add no Docker files.

Done when the Docker files match the answer.

## Justfile

Follow the `just` skill and write one justfile for this project: the standard recipes for the stack you just created, plus `dev` and `stop` when Docker is yes.

Done when the `just` skill's done-when criteria pass.

## README

Write `README.md`: what the project is, then the install, run and check commands as `just` recipes, and each variable in `.env.example` with one line on what it sets. When Docker is yes, say to copy `.env.example` to `.env`, then run `just dev`.

Done when every command in the README runs as written and every variable in `.env.example` is described.
