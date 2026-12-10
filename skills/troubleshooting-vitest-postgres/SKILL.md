---
name: troubleshooting-vitest-postgres
description: >-
  Vitest 5 shared Postgres: use when DB tests race or fail under vi.mock('pg'),
  or frontend/unit projects run Postgres setupFiles or globalSetup.
---

# Vitest 5 with one shared Postgres database

Keep the test runner the repository already has.

## Scope `globalSetup` and `setupFiles` to DB projects

Inline Vitest projects inherit options from root `test`. Attach **both** `globalSetup` and `setupFiles` only to the database projects, not to root `test`, so frontend and pure-unit projects never open database connections or run migrations.

## Split shared and isolated DB projects

Vitest 5 isolates every test file by default. Against one shared Postgres database, disable file parallelism (`fileParallelism: false`) and split database tests into two projects:

- **`shared` (`isolate: false`):** the default project for DB tests. Sharing the module graph avoids re-creating pools per file; reset process-local caches and rate limiters in the shared `beforeEach`.
- **`isolated` (`isolate: true`):** only for test files that use `vi.mock('pg')` or mock other shared DB modules so mocks do not leak across files. Prefer passing the DB client via dependency injection over module mocking, and move a file back to `shared` once `vi.mock('pg')` is removed.

## Lazy pool access in hooks

Do not create or open the `pg` pool at module top level. Acquire the pool lazily inside `beforeAll` or helper calls so `vi.mock('pg')` takes effect before the first connection, and avoid closing a shared pool in a single file's `afterAll` under `isolate: false` (which breaks subsequent test files sharing that pool).
