---
title: Authentication and RBAC
description: How badmin handles sessions, permissions, system roles, API protection, and route guards.
---

## Authentication model

The template uses cookie-based sessions:

- On sign-in, the server sets an HttpOnly session cookie.
- The frontend never stores a token itself.
- Each request reuses the session through the cookie.
- The session user includes a snapshot of `roles` and `permissions`.

## API endpoints

### Authentication

| Method | Path                    | Description                                 |
| ------ | ----------------------- | ------------------------------------------- |
| `POST` | `/auth/login`           | Sign in and set the session cookie          |
| `POST` | `/auth/logout`          | Clear the current session cookie            |
| `GET`  | `/auth/session`         | Return the signed-in user                   |
| `POST` | `/auth/change-password` | Change the password and refresh the session |

### Dashboard

| Method | Path                 | Permission       |
| ------ | -------------------- | ---------------- |
| `GET`  | `/dashboard/summary` | `dashboard:view` |

### Users

| Method   | Path                             | Permission    |
| -------- | -------------------------------- | ------------- |
| `GET`    | `/users`                         | `users:read`  |
| `POST`   | `/users`                         | `users:write` |
| `POST`   | `/users/batch`                   | `users:write` |
| `PATCH`  | `/users/:userId`                 | `users:write` |
| `POST`   | `/users/:userId/password`        | `users:write` |
| `POST`   | `/users/:userId/revoke-sessions` | `users:write` |
| `DELETE` | `/users/:userId`                 | `users:write` |

### Roles

| Method   | Path             | Permission    |
| -------- | ---------------- | ------------- |
| `GET`    | `/roles`         | `roles:read`  |
| `POST`   | `/roles`         | `roles:write` |
| `PATCH`  | `/roles/:roleId` | `roles:write` |
| `DELETE` | `/roles/:roleId` | `roles:write` |

## Permissions

Built-in permissions:

- `dashboard:view`
- `users:read`
- `users:write`
- `roles:read`
- `roles:write`
- `settings:write`

To add a permission, see [Customization](./customization.md#add-a-permission).

## System roles

The template ships four system role blueprints:

- `super-admin`: every permission.
- `admin`: manages users and roles.
- `operator`: views the dashboard and maintains users.
- `auditor`: read-only access to users and roles.

System roles:

- Are created or updated by the seed script.
- Have fixed identifiers.
- Cannot be deleted.

Custom roles that still have members cannot be deleted either.

## Frontend protection

The frontend has two layers of protection.

### Session

- Signed-out users who open a console page are redirected to `/login`.

### Permissions

- Pages declare what they need with `AuthGuard permission="..."`.
- The sidebar only shows pages the current user can open.
- Without permission, the page shows a clear access-denied message instead of failing silently.

## Session invalidation

These actions invalidate older sessions:

- A user changes their own password.
- An admin resets a user's password and chooses to revoke sessions.
- An admin revokes a user's sessions.

As a result:

- Browsers signed in with the old password stop working.
- Admins can force suspicious devices to sign out.

## Localized errors

Authentication and permission errors are available in English and Chinese:

- The web app sends `X-Locale` with every request.
- The server returns error messages in that language.
- This covers being signed out, missing permissions, validation failures, and missing resources.
