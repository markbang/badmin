import type { SessionUser } from '@repo/contracts'
import type { Context } from 'hono'
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { env, getSessionSecret, getSessionSecure } from '@/config/env'
import { LocalizedHTTPException } from '@/lib/i18n'
import type { AuthService } from '@/modules/auth/auth.service'

export type AppEnv = {
  Variables: {
    sessionUser: SessionUser
  }
}

const SESSION_COOKIE = 'badmin_session'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SESSION_SEPARATOR = ':'
const sessionSecret = getSessionSecret()

export interface SessionCookiePayload {
  userId: string
  sessionVersion: number
}

function resolveSameSite(): 'Lax' | 'Strict' | 'None' {
  if (env.SESSION_SAME_SITE === 'strict') {
    return 'Strict'
  }

  if (env.SESSION_SAME_SITE === 'none') {
    return 'None'
  }

  return 'Lax'
}

function cookieOptions() {
  return {
    domain: env.SESSION_DOMAIN,
    httpOnly: true,
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: resolveSameSite(),
    secure: getSessionSecure(),
  }
}

export async function setSessionCookie(
  context: Context,
  userId: string,
  sessionVersion: number,
) {
  await setSignedCookie(
    context,
    SESSION_COOKIE,
    `${userId}${SESSION_SEPARATOR}${sessionVersion}`,
    sessionSecret,
    cookieOptions(),
  )
}

export function clearSessionCookie(context: Context) {
  deleteCookie(context, SESSION_COOKIE, {
    domain: env.SESSION_DOMAIN,
    path: '/',
  })
}

function parseSessionCookieValue(value: string): SessionCookiePayload | null {
  const [userId, versionValue] = value.split(SESSION_SEPARATOR)
  const sessionVersion = Number.parseInt(versionValue ?? '', 10)

  if (!userId || Number.isNaN(sessionVersion) || sessionVersion < 1) {
    return null
  }

  return {
    userId,
    sessionVersion,
  }
}

export function requireSession(authService: AuthService) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const sessionValue = await getSignedCookie(
      c,
      sessionSecret,
      SESSION_COOKIE,
    )

    if (typeof sessionValue !== 'string') {
      throw new LocalizedHTTPException(401, 'auth.loginRequired')
    }

    const sessionPayload = parseSessionCookieValue(sessionValue)

    if (!sessionPayload) {
      clearSessionCookie(c)
      throw new LocalizedHTTPException(401, 'auth.sessionExpired')
    }

    const session = await authService.getSession(sessionPayload)

    if (!session) {
      clearSessionCookie(c)
      throw new LocalizedHTTPException(401, 'auth.sessionExpired')
    }

    c.set('sessionUser', session.user)
    await next()
  })
}

export function requirePermission(permission: string) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const user = c.get('sessionUser')

    if (!user.permissions.includes(permission)) {
      throw new LocalizedHTTPException(403, 'common.permissionDenied')
    }

    await next()
  })
}
