# Postgres

## Image

- At project creation, take the latest major and pin to it (`postgres:18-alpine`). Alpine is the default; take the Debian image when you need extensions outside `contrib`.
- Keep the variant fixed for the life of a volume. glibc and musl/ICU sort text differently, so switching silently breaks existing text indexes.

## Data volume

- For 18 and later, mount the volume at `/var/lib/postgresql`. The entrypoint refuses to start when anything is mounted at the old `/var/lib/postgresql/data`, even an empty volume.
- Moving an existing volume from 17 to 18 also needs `pg_upgrade`; a new major cannot read the old data directory.

## Healthcheck

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U \"$${POSTGRES_USER}\" -d \"$${POSTGRES_DB}\""]
  interval: 2s
  timeout: 5s
  retries: 30
```

`-h 127.0.0.1` makes the check go over TCP. During init the image runs a temporary server on the socket only, and a socket check would pass before the real server starts.

## Test database

Tests use a separate `postgres-test` service in `compose.dev.yml` only, with its data on `tmpfs`, so each start is empty and fast:

```yaml
postgres-test:
  image: postgres:18-alpine
  tmpfs:
    - /var/lib/postgresql
```
