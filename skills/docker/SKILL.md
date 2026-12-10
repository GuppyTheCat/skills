---
name: docker
description: >-
  Docker and Compose: use when writing or reviewing a Dockerfile, compose file
  or .dockerignore, or adding Docker to a project.
---

# Docker

Conventions for a project's Dockerfile and Compose files. Versions come from each image's official page on the day you apply them.

Read the runtime file before writing its stages: [node.md](node.md) when the image runs Node, [python.md](python.md) when it runs Python. Read [postgres.md](postgres.md) when the stack has Postgres.

## When it applies

Any repository, whenever the task is about Docker: writing, reviewing, adding or fixing a Dockerfile, a Compose file or `.dockerignore`, including restructuring existing files to these conventions. When a task touches a Docker file only in passing, such as adding one environment variable, follow these conventions on the lines you touch and mention the rest without changing it.

## Files

- **`Dockerfile`**, one per app, with the stages `base` (the base image and the tools every stage shares), `dev` (toolchain and every dependency), `builder` (installs and compiles) and `runtime` (the final image).
- **`compose.dev.yml`** is the daily stack.
- **`compose.yml`** is the built stack: it builds `target: runtime` and runs it with its dependencies, to prove the image you would ship starts. A server may run it or its own Compose file.
- There is no `prod` stage and no `compose.prod.yml`: no file here is the deployment.
- Both Compose files are complete and standalone. An overlay needs `!reset` or `!override` to remove anything, so the effective stack is visible only through `docker compose config`; a standalone file reads as it runs.
- Each Compose file starts with `name:`: `<app>` in `compose.yml`, `<app>-dev` in `compose.dev.yml`. Without it both take the directory name, replace each other's containers and share volumes.
- Built services carry `build:` and no `image:`, so Compose never pulls or pushes a registry name for them.
- `.dockerignore` lists `.git`, `node_modules`, `.venv`, `.output`, `dist` and `.env*`, and re-includes `!.env.example`, so `COPY . .` keeps secrets, history and host builds out of the image.

## `.env.example`

The first lines select the dev stack, because `docker compose` reads `COMPOSE_FILE` from `.env`:

```bash
# compose.yml builds and runs the runtime image; daily development uses compose.dev.yml.
# `docker compose -f compose.yml ...` overrides this.
COMPOSE_FILE=compose.dev.yml
```

Give every `${VAR:?}` variable a working, non-secret dev value, so both stacks start from a copied `.env`.

## Dockerfile

- Pin base images to a major or minor version plus variant (`node:24-alpine`, `python:3.13-slim-trixie`) and tools to an exact version, so a rebuild never jumps a major or minor version.
- Package stores live in BuildKit cache mounts (`RUN --mount=type=cache,...`), so rebuilds skip downloads without growing the image.
- `runtime` copies only the build output and the production dependencies from `builder`, and runs as a non-root `USER` (the runtime file names it), so a compromised process cannot write the image. `dev` stays root, because the dev stack installs dependencies into a named volume at start.

## Compose, both files

- Give each service an explicit `environment:` list. Each container then sees only its own variables, and `${VAR:?}` stops `up` when a secret is missing. `env_file` hands every variable to every service.
- Interpolate `${VAR:?}` for secrets and `${VAR:-default}` for optional values. Write `$$` for a literal `$`, such as a shell variable inside `healthcheck` or `command`.
- Secrets stay environment variables: on a single host, anyone who can run `docker inspect` already has root-equivalent access, so Docker secrets add files without adding protection.
- Build `DATABASE_URL` from the `POSTGRES_*` parts, so the app and the database read one set of values.
- `command:` lives in Compose, so one image can back several services.
- Services reach each other by service name. When an external tool needs a stable name, add a network alias; `container_name` blocks scaling and collides across stacks.
- Every `depends_on` entry has a `condition`. Every long-running dependency has a `healthcheck` written in the image's own runtime (`pg_isready`, `node -e`, `python -c`), because slim images ship without `curl`; a one-shot dependency is waited on with `service_completed_successfully`.
- The app serves `/health`, which returns 2xx without auth or a database round trip, and its healthcheck probes that path.
- `migrate` is a one-shot service that runs the migrations and exits. It builds `target: dev`, because the migration tool is a dev dependency, and the app depends on it with `service_completed_successfully`. Running it on every `up` is safe: migration tools skip applied migrations.
- Publish ports on `127.0.0.1` (`"127.0.0.1:3000:3000"`). Docker's iptables rules bypass UFW and laptop firewalls alike, so a bare port is open to the network.

## Dev stack (`compose.dev.yml`)

- Bind-mount the code at `.:/app` and keep the dependency directory in a named volume, so host and container never share native builds.
- `deps` is a one-shot service that installs dependencies into that volume and exits; the runtime file gives its command. It is the only service that installs into the volume, because the volume is seeded from the image only once and parallel installs into one volume race. `migrate` and the app depend on it with `service_completed_successfully`.
- Leave out `restart`, so a crash stays visible.
- Root-owned files on the host from the dev containers are handled by `troubleshooting-docker-compose`.

## Built stack (`compose.yml`)

- The app builds `target: runtime`. The database has no `ports`.
- There is no `deps` service; the image already holds the dependencies.
- Data lives in named volumes.
- Every service takes logging from one anchor, so a chatty container cannot fill the disk:

  ```yaml
  x-logging: &logging
    driver: json-file
    options:
      max-size: 10m
      max-file: "3"

  services:
    app:
      logging: *logging
  ```

- `restart: unless-stopped` goes on long-running services only; a one-shot service with it would loop.

## On a server

For whichever Compose file the server runs:

- Generate secrets with `openssl rand -hex 24` into a `.env` with mode `600`.
- In a Compose file the server owns, declare data volumes `external: true` and create them once with `docker volume create`, so `docker compose down -v` cannot delete them. When the server runs the repository's `compose.yml` as it is, its volumes stay plain named volumes and `down -v` is never run there; `external: true` in `compose.yml` would break `docker compose -f compose.yml up --build --wait` on every machine that has not created the volumes.
- Publish on `${APP_HOST:-127.0.0.1}` when the reverse proxy reaches the app on another interface.

## Done when

With `.env` copied from `.env.example`:

- `docker compose config --quiet` and `docker compose -f compose.yml config --quiet` exit 0.
- `docker compose up --wait` leaves every dev service healthy, or exited with code 0.
- `docker compose -f compose.yml up --build --wait` does the same for the built stack.

`--wait` accepts an exited one-shot service only when another service depends on it with `service_completed_successfully`; otherwise it waits for it to run and fails.
