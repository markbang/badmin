---
title: Architecture
description: The badmin monorepo layout, frontend and backend layers, shared contracts, themes, and i18n.
---

## Monorepo layout

```text
.
├── apps
│   ├── docs     # Fumadocs documentation site
│   ├── server   # Hono API, Drizzle, SQLite, seed
│   └── web      # TanStack Start admin console
├── docs         # Documentation content (Fumadocs MD/MDX)
└── packages
    ├── contracts # Zod schemas and types shared by web and server
    └── ui        # Components, styles, and fonts built on ui-sdk
```

## Frontend layers

`apps/web` is split by responsibility:

- `src/routes`: TanStack Start file routes.
- `src/features`: page logic, grouped by feature.
- `src/components`: the console shell, navigation, and shared interactive components.
- `src/lib`: the API client, auth context, themes, i18n, and formatting helpers.

A typical request:

1. A route loads a page.
2. `AuthGuard` checks the current session and permissions.
3. Feature components call the API through `api.ts`.
4. Each request carries the session cookie and `X-Locale`.
5. The response is typed by the shared contracts and rendered.

## Backend layers

`apps/server` uses a light layered structure:

- `routes`: HTTP routes and input parsing.
- `middleware`: session and permission middleware.
- `modules`: services for auth, users, roles, and the dashboard.
- `repositories`: data access built on Drizzle.
- `db`: the database connection, schema, seed, and migration config.
- `lib`: password hashing, i18n, request parsing, and system role blueprints.

Dependencies point one way:

- `routes -> modules -> repositories -> db`

## Shared contracts

`packages/contracts` defines the Zod schemas and TypeScript types that both sides use:

- `auth.ts`: sign-in, password change, and the session user.
- `admin.ts`: users, roles, pagination, and dashboard responses.
- `permissions.ts`: the permission catalog.

This means:

- The frontend and backend share one definition of every request and response.
- Routes validate input directly against the schemas.
- Pages consume stable types.

## Data model

SQLite is the default database. The core tables are:

- `users`: console accounts.
- `roles`: role definitions.
- `permissions`: the permission dictionary.
- `user_roles`: the many-to-many link between users and roles.
- `role_permissions`: the many-to-many link between roles and permissions.

This is a standard RBAC model:

- Users never hold permissions directly.
- Users get permissions through their roles.
- The session caches a snapshot of roles and permissions, so the frontend does not recompute them on every render.

## Authentication and sessions

- On sign-in, the server sets a session cookie.
- `requireSession` resolves the current user on every request.
- Protected endpoints also go through `requirePermission`.
- Changing a password or revoking sessions bumps `sessionVersion`, which invalidates older sessions.

## Themes and UI

The visual layer has these parts:

- Color mode: `light` / `dark` / `system`
- Brand palettes: several built-in palettes
- UI components: built on ui-sdk, styled by `@repo/ui` and UnoCSS
- Agent: `apps/web/src/lib/agent.ts` creates the ui-sdk agent bridge and registers it through WebMCP. Actions marked with `data-agent-confirm`, such as deleting a user, need a human to confirm on the page.

Fonts are bundled as local packages, so builds do not fetch fonts over the network.

## Internationalization

Built-in locales:

- `zh-CN`
- `en-US`

Principles:

- UI text comes from message dictionaries.
- API requests pass `X-Locale` through.
- The server returns error messages in the requested language.
- The frontend translates system role names and permission labels itself, so it does not depend on the language of the seed data.
