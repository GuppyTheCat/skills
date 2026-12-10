# skills

Personal agent skills.

Layout: `skills/<name>/SKILL.md`.

## Skills

- **new-project** — New projects. Use when creating a project or repository in any language.
- **node-defaults** — Node defaults. Use when new-project picks Node or TypeScript, or when the user asks to align a repo to those defaults.
- **python-defaults** — Python defaults. Use when new-project picks Python, or when the user asks to align a repo to those defaults.
- **python-code** — Python code: use when writing or editing Python modules or imports, or running tests, lint or dependency commands in a uv project.
- **python-tests** — Python tests: use when writing or editing pytest tests, conftest.py, fixtures, test mocks or parametrize cases, or configuring pytest and coverage.
- **telegram-bots** — Telegram bots. Use when creating a Telegram bot or a grammY bot.
- **russian-prose** — Natural Russian prose. Use when writing, editing or reviewing any Russian text in any repository: notes, replies, README, commits, PRs.
- **screenshot** — Screenshots of web pages and app screens. Use when capturing a page as a PNG for a report, a review or a visual check, or comparing a UI with a reference.
- **implement-with-subagents** — Implement a plan with subagents. Use when the user says implement with subagents, parallel or concurrent subagents, same model, inherit model, inherited model, names a model for subagents, or runs /implement-with-subagents.
- **nuxt-4** — Nuxt 4 / Nitro 2: use when hooks clash with h3 v2, useFetch ignores plugins, test tsc drops files or h3, .nuxt EACCES, or useRuntimeConfig is stale.
- **docker** — Docker and Compose: use when writing or reviewing a Dockerfile, compose file or .dockerignore, or adding Docker to a project.
- **compose-dev** — Docker Compose dev: use when bind mounts block rm or git worktree remove, published ports hang, or DNS fails with EAI_AGAIN.
- **vitest-postgres** — Vitest 5 shared Postgres: use when DB tests race or fail under vi.mock('pg'), or frontend/unit projects run Postgres setupFiles or globalSetup.
- **skill-craft** — Skill authoring: use when writing a SKILL.md, fixing trigger misses or bad skill guidance, trimming skill descriptions, or validating a skills repo.

## Install

All skills:

```bash
npx skills add GuppyTheCat/skills
```

One skill, project-local:

```bash
npx skills add GuppyTheCat/skills --skill <name>
```
