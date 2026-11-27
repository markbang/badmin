---
title: Getting started
description: Run badmin locally, set up the database, and fix common startup problems.
---

## Requirements

- Bun `>= 1.4.5` (`apps/server` runs directly on Bun)
- Node.js `>= 22.13` (used by the Vite and Next.js toolchains)
- Linux, macOS, or WSL

## Install dependencies

```bash
bun install
```

## Create env files

```bash
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

### Server variables

`apps/server/.env`

```bash
DB_FILE_NAME=./data/badmin.sqlite
PORT=4000
WEB_ORIGIN=http://localhost:3000
SESSION_SECRET=replace-with-a-long-random-string-at-least-32-chars
SESSION_DOMAIN=
SESSION_SAME_SITE=lax
SESSION_SECURE=false
SEED_ADMIN_EMAIL=admin@badmin.dev
SEED_ADMIN_PASSWORD=ChangeMe123!
```

Key variables:

- `DB_FILE_NAME`: path to the SQLite file.
- `WEB_ORIGIN`: the frontend origin allowed to send cookies.
- `SESSION_SECRET`: replace with a long random string.
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`: the initial admin account.

### Web variables

`apps/web/.env`

```bash
VITE_API_BASE_URL=http://localhost:4000
```

You can also set it to `/api`. In development, Vite proxies `/api` to `http://localhost:4000`, so the web app and the API share an origin and work under any hostname.

## Set up the database

```bash
bun run db:migrate
bun run db:seed
```

The database file is `apps/server/data/badmin.sqlite` by default.

## Start the dev servers

```bash
bun run dev
```

Then open:

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Docs: `http://localhost:3001`

## Default admin account

- Email: `admin@badmin.dev`
- Password: `ChangeMe123!`

## Commands

```bash
# Development
bun run dev

# Checks
bun run lint
bun run check
bun run test
bun run build

# Database
bun run db:generate
bun run db:migrate
bun run db:seed
bun run db:studio
```

## Languages and themes

- `zh-CN` and `en-US` are built in.
- Settings lets you switch the language, color mode, and brand palette.
- The web app sends `X-Locale` with every API request.
- The server returns error messages in the language from `X-Locale`.

## Troubleshooting

### `GET /auth/session` returns `500`

Check these first:

1. You have run `bun run db:migrate` and `bun run db:seed`.
2. `apps/server/.env` exists and `SESSION_SECRET` is set.
3. `WEB_ORIGIN` matches the address you open the web app at.
4. `VITE_API_BASE_URL` points to the right API address.
5. `apps/server/data/badmin.sqlite` is writable.

### The session drops right after signing in

- Make sure `SESSION_DOMAIN` is not set to the wrong domain.
- Keep `SESSION_SECURE=false` for local development.
- Cross-origin requests must include cookies. The template's API client already does this.
