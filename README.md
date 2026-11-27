<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/badmin-horizontal-white.svg">
    <img src="assets/brand/badmin-horizontal.svg" alt="badmin" height="48">
  </picture>
</h1>

English | [简体中文](./README.zh-CN.md)

`badmin` is a full-stack admin console template with a separate frontend and backend. It is meant to be the base of a real admin app, not a demo: sign-in, sessions, RBAC, and user and role management all work out of the box.

- **Frontend**: TanStack Start, React 19, ui-sdk, UnoCSS
- **Backend**: Bun, Hono, Drizzle ORM, SQLite (`bun:sqlite`), Zod
- **Included**: sign-in, session cookies, RBAC, user and role management, themes, `en-US` / `zh-CN` i18n, a docs site

## Use this template

Click **Use this template** on GitHub, or use the `gh` CLI:

```bash
gh repo create my-admin --template markbang/badmin --private --clone
```

Then make it yours:

- Replace `badmin` with your project name. It appears in the session cookie name, local storage keys, the SQLite file name, and the page titles.
- Replace the logo in `assets/brand`, `packages/ui/src/components/logo.tsx`, and `apps/web/public`.
- Set a new `SESSION_SECRET` and your own seed admin credentials in `apps/server/.env`.
- Update the copyright holder in [`LICENSE`](./LICENSE).

## Features

- **Layout**: fixed sidebar on desktop, drawer navigation on mobile, header with breadcrumbs
- **Authentication**: sign in, sign out, session lookup, password change, session expiry, and permission checks
- **RBAC**: permissions, roles, and user–role links, ready to extend
- **User lifecycle**: reset password, force sign-out, enable/disable, bulk actions, delete
- **Lists**: search, filters, pagination, row actions, and bulk actions
- **Themes**: `light`, `dark`, `system`, plus brand color palettes
- **i18n**: `en-US` and `zh-CN` built in, switchable in Settings. The API client sends `X-Locale`, and the server returns errors in that language.
- **Agent-ready**: ui-sdk components can be read and operated by agents through WebMCP. Destructive actions such as deleting a user still ask a human to confirm on the page.
- **Docs site**: a Fumadocs app in `apps/docs`, with content in the root `docs` folder
- **SQLite by default**: no database server to run locally

## Project structure

```text
.
├── apps
│   ├── docs      # Fumadocs documentation site
│   ├── server    # Hono API, Drizzle, SQLite, seed
│   └── web       # TanStack Start admin console
├── assets
│   └── brand     # Logo and brand assets
├── docs          # Documentation content (Markdown/MDX)
├── packages
│   ├── contracts # Zod schemas and types shared by web and server
│   └── ui        # Shared components and global styles, built on ui-sdk
└── .github
    └── workflows # CI and Release
```

## Getting started

Requires Bun `>= 1.4.5` and Node.js `>= 22.13`.

```bash
# 1. Install dependencies
bun install

# 2. Create env files
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env

# 3. Set up the database
bun run db:migrate
bun run db:seed

# 4. Start everything
bun run dev
```

| App  | URL                     |
| ---- | ----------------------- |
| Web  | `http://localhost:3000` |
| API  | `http://localhost:4000` |
| Docs | `http://localhost:3001` |

Default admin account:

- Email: `admin@badmin.dev`
- Password: `ChangeMe123!`

## Commands

```bash
# Development
bun run dev

# Quality (run all four before committing; CI runs the same)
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

## Environment variables

### `apps/server/.env`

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

- `SESSION_DOMAIN`: set the cookie domain explicitly when deploying across subdomains
- `SESSION_SAME_SITE`: `lax`, `strict`, or `none`
- `SESSION_SECURE`: override the cookie's `Secure` flag

### `apps/web/.env`

```bash
VITE_API_BASE_URL=http://localhost:4000
```

You can also set it to `/api`. In development, Vite proxies `/api` to `http://localhost:4000`, so the web app and the API share an origin and work under any hostname.

## Database

- SQLite by default, stored at `apps/server/data/badmin.sqlite`
- Migrations live in `apps/server/drizzle`

## Internationalization

- `en-US` and `zh-CN` are built in.
- The server renders the first page in Chinese. After hydration, the app switches to the saved language or the browser language.
- Change the language in Settings. The choice is saved to local storage.

## CI and releases

Two GitHub Actions workflows are included:

- **CI** runs `lint`, `check`, `test`, and `build` on pushes to `main` and on pull requests.
- **Release** runs `changelogithub` to create a GitHub Release when you push a `v*` tag:

```bash
git tag v0.1.0
git push origin v0.1.0
```

## Documentation

The docs are written in Chinese.

- [Overview](./docs/index.md)
- [Getting started](./docs/getting-started.md)
- [Architecture](./docs/architecture.md)
- [Authentication and RBAC](./docs/auth-rbac.md)
- [Customization](./docs/customization.md)
- [Development and releases](./docs/development.md)

## License

[MIT](./LICENSE)
