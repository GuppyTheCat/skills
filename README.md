# skills

Personal agent skills.

## Skills

### Project setup

- **new-project** — New projects. Use when creating a project or repository in any language.
- **node-defaults** — Node defaults. Use when new-project picks Node or TypeScript, or when the user asks to align a repo to those defaults.
- **python-defaults** — Use when new-project picks Python, when writing a plan that adds a Python project, or when the user asks to align a repo to those defaults.
- **docker** — Docker and Compose: use when writing or reviewing a Dockerfile, compose file or .dockerignore, or adding Docker to a project.
- **just** — Justfiles: use when writing, editing, or reviewing a justfile.
- **telegram-bots** — Telegram bots. Use when creating a Telegram bot or a grammY bot.

### Tools

- **uv** — uv. Use when the project's package manager is uv, or when adding, locking, syncing, or running commands with uv.
- **pnpm** — pnpm. Use when the project's package manager is pnpm, or when installing, adding, or locking dependencies with pnpm.
- **npm** — npm. Use when the project's package manager is npm, or when an npm install script needs approval.
- **ruff** — Ruff. Use when linting, formatting, or configuring lint rules in a Python project with ruff.
- **ty** — ty. Use when type-checking a Python project with ty.
- **eslint** — ESLint. Use when setting up ESLint, or when ESLint and Prettier would both format.
- **prettier** — Prettier. Use when setting up Prettier or formatting with it.

### Python

- **python-code** — Python code: use when writing or editing Python modules, imports, or settings from the environment or a .env file, or running tests in a uv project.
- **python-tests** — Python tests: use when writing or editing pytest tests, conftest.py, fixtures, test mocks or parametrize cases, or configuring pytest and coverage.

### Writing

- **git-commits** — Commit messages: use when writing, amending or reviewing a commit message, unless the repo documents its own convention.
- **russian-prose** — Natural Russian prose. Use when writing, editing or reviewing any Russian text in any repository: notes, replies, README, commits, PRs, MRs.
- **skill-craft** — Skill authoring: use when writing a SKILL.md, fixing trigger misses or bad skill guidance, trimming skill descriptions, or validating a skills repo.

### Agent workflow

- **implement-with-subagents** — Implement a plan with subagents. Use when the user says implement with subagents, parallel or concurrent subagents, same model, inherit model, inherited model, names a model for subagents, or runs /implement-with-subagents.
- **screenshot** — Screenshots of web pages and app screens. Use when capturing a page as a PNG for a report, a review or a visual check, or comparing a UI with a reference.

### Troubleshooting

Known traps and their fixes. Names start with `troubleshooting-`.

- **troubleshooting-docker-compose** — Docker Compose dev: use when bind mounts block rm or git worktree remove, published ports hang, or DNS fails with EAI_AGAIN.
- **troubleshooting-nuxt-4** — Nuxt 4 / Nitro 2: use when hooks clash with h3 v2, useFetch ignores plugins, test tsc drops files or h3, .nuxt EACCES, or useRuntimeConfig is stale.
- **troubleshooting-vitest-postgres** — Vitest 5 shared Postgres: use when DB tests race or fail under vi.mock('pg'), or frontend/unit projects run Postgres setupFiles or globalSetup.

## Install

All skills:

```bash
npx skills add GuppyTheCat/skills --skill '*'
```

One skill:

```bash
npx skills add GuppyTheCat/skills --skill <name>
```

Add `-g` to install for your user instead of the current project.

## Dependencies

Some skills here tell the agent to follow skills from other repositories. Each command below asks which skills to install; pick the ones named.

### [mattpocock/skills](https://github.com/mattpocock/skills)

`skill-craft` uses `writing-for-agents`.

```bash
npx skills add mattpocock/skills
```

### [obra/superpowers](https://github.com/obra/superpowers)

`skill-craft` uses `writing-skills`. 

`implement-with-subagents` uses `subagent-driven-development`. 

`task-brief` is a script inside `subagent-driven-development`, not a separate skill.

If you installed Superpowers as a plugin, you already have these skills.

Either way use this command.

```bash
npx skills add obra/superpowers
```
