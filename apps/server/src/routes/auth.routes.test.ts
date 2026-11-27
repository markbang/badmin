import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { beforeEach, describe, expect, it } from 'bun:test'
import type { SessionUser } from '@repo/contracts'
import { LocalizedHTTPException, resolveRequestLocale, translate } from '@/lib/i18n'
import { createAuthRoutes } from '@/routes/auth'

const sessionUser: SessionUser = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Admin',
  email: 'admin@example.com',
  status: 'active',
  roles: [{ id: '22222222-2222-4222-8222-222222222222', name: 'Admin', slug: 'admin' }],
  permissions: ['dashboard:view', 'users:write'],
  lastLoginAt: null,
}

function extractCookieHeader(setCookie: string | null) {
  return setCookie?.split(';')[0] ?? ''
}

function createRouteTestAuthService() {
  let sessionVersion = 1

  return {
    changePassword: async () => {
      sessionVersion += 1
      return {
        sessionVersion,
        user: sessionUser,
      }
    },
    getSession: async (payload: { sessionVersion: number; userId: string }) => {
      if (payload.userId !== sessionUser.id || payload.sessionVersion !== sessionVersion) {
        return null
      }

      return { user: sessionUser }
    },
    login: async () => ({
      sessionVersion,
      user: sessionUser,
    }),
  }
}

function createTestApp() {
  const app = new Hono()
  const authService = createRouteTestAuthService()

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
  app.route('/auth', createAuthRoutes({ authService }))

  return { app }
}

describe('auth routes', () => {
  beforeEach(() => {
    process.env.SESSION_SECRET = 'test-session-secret-test-session-secret'
  })

  it('returns 401 when session cookie is missing', async () => {
    const { app } = createTestApp()
    const response = await app.request('/auth/session')

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      message: '请先登录',
    })
  })

  it('localizes auth errors in english when X-Locale is set', async () => {
    const { app } = createTestApp()
    const response = await app.request('/auth/session', {
      headers: { 'X-Locale': 'en-US' },
    })

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      message: 'Please sign in first',
    })
  })

  it('invalidates the previous cookie after changing password', async () => {
    const { app } = createTestApp()
    const loginResponse = await app.request('/auth/login', {
      body: JSON.stringify({
        email: sessionUser.email,
        password: 'ChangeMe123!',
      }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
    const initialCookie = extractCookieHeader(loginResponse.headers.get('set-cookie'))
    const sessionResponse = await app.request('/auth/session', {
      headers: { Cookie: initialCookie },
    })

    expect(loginResponse.status).toBe(200)
    expect(sessionResponse.status).toBe(200)

    const changePasswordResponse = await app.request('/auth/change-password', {
      body: JSON.stringify({
        currentPassword: 'ChangeMe123!',
        nextPassword: 'ChangeMe456!',
      }),
      headers: {
        'Content-Type': 'application/json',
        Cookie: initialCookie,
      },
      method: 'POST',
    })
    const refreshedCookie = extractCookieHeader(
      changePasswordResponse.headers.get('set-cookie'),
    )
    const expiredSessionResponse = await app.request('/auth/session', {
      headers: { Cookie: initialCookie },
    })
    const refreshedSessionResponse = await app.request('/auth/session', {
      headers: { Cookie: refreshedCookie },
    })

    expect(changePasswordResponse.status).toBe(200)
    expect(expiredSessionResponse.status).toBe(401)
    expect(refreshedSessionResponse.status).toBe(200)
  })
})
