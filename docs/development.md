---
title: Development and releases
description: Daily development, tests, CI, releases, and documentation guidelines.
---

## Daily workflow

```bash
bun install
bun run db:migrate
bun run db:seed
bun run dev
```

Before committing, run at least:

```bash
bun run lint
bun run check
bun run test
bun run build
```

## Tests

All tests run with `bun test`. `apps/web` gets a DOM from happy-dom.

- `apps/server`: service and route tests
- `apps/web`: component, feature, and utility tests

Server tests cover:

- The auth service
- The users service
- The roles service
- Auth routes
- User routes

## CI

The `CI` GitHub Actions workflow runs on:

- Pushes to `main`
- Pull requests

Steps:

1. `bun install --frozen-lockfile`
2. `bun run lint`
3. `bun run check`
4. `bun run test`
5. `bun run build`

This means:

- `package.json` and `bun.lock` must stay in sync.
- The build must not depend on unreliable online resources.

## Releases

The `Release` workflow:

- Runs when you push a `v*` tag
- Creates a GitHub Release with `changelogithub`

```bash
git tag v0.1.0
git push origin v0.1.0
```

## Contributing

- Prefer small, complete changes.
- When changing an API, update the shared contracts first, then the server and web code.
- When changing permissions or roles, update the tests and docs too.
- When changing environment variables, update `.env.example` and the README too.

## Documentation

- The root `README` covers the project overview and first run.
- `docs/` holds the long-lived engineering docs, in English.
- Docs describe the code as it is now. Remove promises about future work once they go stale.
