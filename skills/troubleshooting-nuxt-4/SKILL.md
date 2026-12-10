---
name: troubleshooting-nuxt-4
description: >-
  Nuxt 4 / Nitro 2: use when hooks clash with h3 v2, useFetch ignores plugins,
  test tsc drops files or h3, .nuxt EACCES, or useRuntimeConfig is stale.
---

# Nuxt 4 (Nitro 2)

Keep the Nuxt version the repository already has. These notes apply to Nuxt 4.6 with Nitro 2 (`nitropack` 2); Nitro 3 uses a single `h3` v2 event shape (Nuxt 5).

## Nitro 2 event types

A Nitro 2 plugin hook (`nitroApp.hooks.hook(...)`) receives Nitro's nested `h3` v1 event: read `event.node.req` and `event.node.res.statusCode` (or `error.statusCode` in error hooks), not `h3` v2's `event.res.status`. When a direct root `h3` v2 dependency overrides the hook's inferred event type, declare a minimal local event type on the hook instead of importing `H3Event` from root `h3`.

## Runtime config in tests

Validate environment and runtime config at boot, and read `useRuntimeConfig()` at the call site rather than caching values at module load. If a module caches a derived object (such as an API client or limiter), expose an explicit setter or reset helper and call it in tests whenever config changes.

## Server-test `h3` alias (`.nuxt/tsconfig.server.tests.json`)

TypeScript replaces `compilerOptions.paths` wholesale when a child tsconfig sets `paths`. On Nuxt 4.6, `.nuxt/tsconfig.server.json` points `h3` at Nitro's nested `h3` v1. When server tests need root `h3` v2 while keeping every other generated alias:

1. Copy `.nuxt/tsconfig.server.json` to a sibling file **inside `.nuxt/`** (for example `.nuxt/tsconfig.server.tests.json`) so relative paths inside `paths` remain valid.
2. Rewrite only the `h3` entry in that copy to point at root `h3` v2.
3. Have the server-test tsconfig extend `.nuxt/tsconfig.server.tests.json`.

## Sibling typechecks

`nuxi typecheck` checks only the Nuxt app project. Typecheck scripts and each test project with their own `tsconfig` via `tsc --noEmit`, generating `.nuxt/tsconfig.server.tests.json` before `tsc` runs. Keep Nitro route and plugin entry files out of a scripts `tsconfig` that typechecks imported server modules.

## Inherited `exclude` in test tsconfigs

`.nuxt/tsconfig.json` excludes `../tests` relative to `.nuxt/`. A child test tsconfig that extends `.nuxt/tsconfig.json` and defines `include` still inherits that parent `exclude` and silently drops the test files. Set `"exclude": []` on the child test tsconfig; paths defined in the parent stay relative to `.nuxt/tsconfig.json`.

## `.nuxt` ownership and regeneration

Run `nuxt prepare`, lint, and typecheck as the same user that writes `.nuxt` so generated files remain writable. After a dev server clears or rebuilds `.nuxt`, run `nuxt prepare` (to regenerate `.nuxt/eslint.config.mjs` and the base `.nuxt/tsconfig.*.json` files) and re-run the repo's script that generates `.nuxt/tsconfig.server.tests.json` before lint, tests, or typecheck read them.

## Wrapping `$fetch` in a plugin

Nuxt 4.6 emits `export const $fetch = globalThis.$fetch` into the generated fetch module, capturing the value present when that module loads. Assigning `globalThis.$fetch` inside a Nuxt plugin does not update the `$fetch` auto-import. Instead, create the wrapped client in a plugin with `$fetch.create(...)`, expose it via `provide: { api }`, call `useNuxtApp().$api` directly, and pass it to `useFetch`:

```ts
useFetch('/api/items', { $fetch: useNuxtApp().$api })
```
