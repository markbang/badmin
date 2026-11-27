---
title: Customization
description: Where to make changes when you add languages, permissions, modules, themes, or switch databases.
---

## Add a language

Languages are defined in:

- `apps/web/src/lib/i18n.tsx`
- `apps/web/src/lib/i18n/messages/zh-CN.ts`
- `apps/web/src/lib/i18n/messages/en-US.ts`
- `apps/server/src/lib/i18n.ts`

A new language needs changes in four places:

1. The frontend message dictionary.
2. The frontend language list and persistence logic.
3. The server error dictionary.
4. The language options in Settings.

Translate the server errors along with the UI. Otherwise the UI and API errors will show different languages.

## Add a permission

1. Add the permission to `packages/contracts/src/permissions.ts`.
2. Decide which system roles get it by default in `apps/server/src/lib/roles.ts`.
3. Add its name to the frontend message dictionaries.
4. Protect the server routes with `requirePermission(...)`.
5. Protect the frontend routes or pages with `AuthGuard`.

## Add a console module

Follow the existing structure.

### Frontend

- `src/routes/<module>.tsx`
- `src/features/<module>/...`
- Put only truly reusable components in `src/components`

### Backend

- `src/routes/<module>.ts`
- `src/modules/<module>/<module>.service.ts`
- `src/repositories/<module>-repository.ts`

### Shared types

- Put input and output schemas in `packages/contracts`

This way:

- Form validation, API types, and page rendering share one contract.
- Module boundaries stay clear, and routes never mix with database code.

## Change the theme and brand colors

Theme code lives in:

- `apps/web/src/lib/theme.tsx`
- `apps/web/uno.config.ts`
- `packages/ui/src/styles/globals.css`

You can change:

- The default color mode
- The list of palettes
- CSS variables
- Fonts and shadows

Fonts are bundled as local packages, so builds do not depend on an online font service.

## Change system roles or seed data

Seed logic lives in:

- `apps/server/src/db/seed.ts`
- `apps/server/src/lib/roles.ts`

If you change the system role blueprints:

- Run `bun run db:seed` again.
- Keep each `slug` stable, or existing environments will lose their role links.

## Switch databases

SQLite is the default because it makes local setup cheap, which suits a template.

To switch to another database:

1. Change the Drizzle client and config.
2. Rebuild the schema and migrations.
3. Check repository queries for dialect-specific code.
4. Verify the seed, tests, and CI again.

Leave the contracts and services alone at first, and only replace the database connection and migrations.

## Add a business field

For example, to add a field to users, change all of these together:

1. `apps/server/src/db/schema.ts`
2. A Drizzle migration
3. `packages/contracts/src/admin.ts`
4. The repository's data mapping
5. The frontend form and table

Changing only the database or only the frontend makes types and runtime data drift apart.
