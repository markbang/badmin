import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { describe, expect, it, vi } from 'bun:test'
import type {
  MutationResult,
  SessionUser,
  UserBatchActionInput,
  UserListQuery,
} from '@repo/contracts'
import { LocalizedHTTPException, resolveRequestLocale, translate } from '@/lib/i18n'
import { createAuthRoutes } from '@/routes/auth'
import { createUserRoutes } from '@/routes/users'

const sessionUser: SessionUser = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Admin',
  email: 'admin@example.com',
  status: 'active',
  roles: [{ id: '22222222-2222-4222-8222-222222222222', name: 'Admin', slug: 'admin' }],
  permissions: ['users:read', 'users:write'],
  lastLoginAt: null,
}

function extractCookieHeader(setCookie: string | null) {
  return setCookie?.split(';')[0] ?? ''
}

function createRouteTestAuthService(user: SessionUser) {
  return {
    changePassword: async () => ({
      sessionVersion: 1,
      user,
    }),
    getSession: async (payload: { sessionVersion: number; userId: string }) => {
      if (payload.userId !== user.id || payload.sessionVersion !== 1) {
        return null
      }

      return { user }
    },
    login: async () => ({
      sessionVersion: 1,
      user,
    }),
  }
}

async function login(app: Hono, user: SessionUser) {
  const loginResponse = await app.request('/auth/login', {
    body: JSON.stringify({
      email: user.email,
      password: 'ChangeMe123!',
    }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  })

  return extractCookieHeader(loginResponse.headers.get('set-cookie'))
}

function createUserRouteTestApp(user: SessionUser) {
  const app = new Hono()
  const batchAction = vi.fn<(_: UserBatchActionInput) => Promise<MutationResult>>()
  const listUsers = vi.fn<(_: UserListQuery) => Promise<{ items: []; pagination: { page: 1; pageSize: 10; total: 0; totalPages: 1 } }>>()

  app.onError((error, c) => {
    if (error instanceof LocalizedHTTPException) {
      return c.json(
        { message: translate(resolveRequestLocale(c.req.raw), error.messageKey) },
        error.status,
      )
    }

    if (error instanceof HTTPException) {
      return c.json({ message: error.message }, error.status)
    }

    return c.json({ message: translate(resolveRequestLocale(c.req.raw), 'common.internalError') }, 500)
  })
  app.route('/auth', createAuthRoutes({ authService: createRouteTestAuthService(user) }))
  app.route(
    '/users',
    createUserRoutes({
      authService: createRouteTestAuthService(user),
      userService: {
        batchAction,
        createUser: vi.fn(),
        deleteUser: vi.fn(),
        listUsers: listUsers.mockResolvedValue({
          items: [],
          pagination: {
            page: 1,
            pageSize: 10,
            total: 0,
            totalPages: 1,
          },
        }),
        resetPassword: vi.fn(),
        revokeSessions: vi.fn(),
        updateUser: vi.fn(),
      },
    }),
  )

  return {
    app,
    batchAction,
    listUsers,
  }
}

describe('user routes', () => {
  it('returns 403 when the current session lacks users:read', async () => {
    const { app } = createUserRouteTestApp({
      ...sessionUser,
      permissions: [],
    })
    const cookie = await login(app, {
      ...sessionUser,
      permissions: [],
    })
    const response = await app.request('/users', {
      headers: { Cookie: cookie },
    })

    expect(response.status).toBe(403)
    await expect(response.json()).resolves.toEqual({
      message: '权限不足',
    })
  })

  it('accepts batch actions for users:write sessions', async () => {
    const { app, batchAction } = createUserRouteTestApp(sessionUser)
    const cookie = await login(app, sessionUser)

    batchAction.mockResolvedValue({
      affected: 2,
      ok: true,
    })

    const response = await app.request('/users/batch', {
      body: JSON.stringify({
        action: 'disable',
        userIds: [
          '33333333-3333-4333-8333-333333333333',
          '44444444-4444-4444-8444-444444444444',
        ],
      }),
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      method: 'POST',
    })

    expect(response.status).toBe(200)
    expect(batchAction).toHaveBeenCalledWith(
      {
        action: 'disable',
        userIds: [
          '33333333-3333-4333-8333-333333333333',
          '44444444-4444-4444-8444-444444444444',
        ],
      },
      sessionUser.id,
    )
  })
})
