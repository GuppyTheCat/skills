---
name: npm
description: >-
  npm. Use when the project's package manager is npm, or when an npm install
  script needs approval.
---

# npm

An explicit project instruction wins. Silence means a setting below is missing. When npm is used and a setting is absent, write it. When a value is already present, leave it, even if it differs. `npm ci` does not write it.

This applies when the project's package manager is npm.

## Scripts

Write a project `.npmrc`:

```
min-release-age=7
strict-allow-scripts=true
```

`min-release-age` is days. A pnpm or yarn project does not get this file.

When npm refuses an install script, ask before adding that package to the allow list (`allow-scripts` / `allowScripts` in the current npm docs). When a release is too new to resolve, leave both settings in place and say so.

Done when a missing `min-release-age` is `7`, a missing `strict-allow-scripts` is `true`, and a value that was already present is unchanged.
