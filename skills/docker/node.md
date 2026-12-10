# Node images

## pnpm

Node 25 and later ship without Corepack, so install pnpm with npm, at the exact version in the `packageManager` field of `package.json`:

```dockerfile
RUN npm install -g pnpm@<exact>
```

Bump both together; a mismatch makes the lockfile churn between host and image.

## Store cache

Point the store at the cache mount explicitly, so its path never depends on the user's home directory:

```dockerfile
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --frozen-lockfile --store-dir /var/cache/pnpm
```

## `runtime`

- **Bundled server** (Nuxt, Nitro): copy only `.output` from `builder` and start `node .output/server/index.mjs`. The bundle carries its own `node_modules`.
- **Unbundled app**: add a stage that runs `pnpm install --prod --frozen-lockfile` with the same cache mount, and copy its `node_modules` plus the build output. `pnpm deploy` works only inside a workspace, so a single-package app uses this stage.
- Run as `USER node`, the unprivileged user the official image ships.

## Compose

- `deps` runs `command: pnpm install --frozen-lockfile`, and the app runs `command: pnpm dev`.
- Bind the dev server to `0.0.0.0`: set `HOST=0.0.0.0` in the Nuxt dev service's `environment:`, or run `vite --host 0.0.0.0` for plain Vite. The healthcheck runs inside the container, so it passes even when the server binds to localhost and the published port is unreachable.
- Healthcheck with Node's own `fetch`:

  ```yaml
  healthcheck:
    test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
  ```
