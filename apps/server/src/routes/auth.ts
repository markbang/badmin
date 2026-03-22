import { changePasswordInputSchema, loginInputSchema } from '@repo/contracts'
import { Hono } from 'hono'
import { parseJson } from '@/lib/request'
import type { AuthService } from '@/modules/auth/auth.service'
import { clearSessionCookie, requireSession, setSessionCookie, type AppEnv } from '@/middleware/session'

interface AuthRouteOptions {
  authService: AuthService
}

export function createAuthRoutes(options: AuthRouteOptions) {
  const router = new Hono<AppEnv>()

  router.post('/login', async (c) => {
    const input = await parseJson(c.req.raw, loginInputSchema)
    const session = await options.authService.login(input)
    await setSessionCookie(c, session.user.id, session.sessionVersion)
    return c.json({ user: session.user })
  })

  router.post('/logout', async (c) => {
    clearSessionCookie(c)
    return c.json({ ok: true })
  })

  router.get('/session', requireSession(options.authService), (c) =>
    c.json({
      user: c.get('sessionUser'),
    }),
  )

  router.post('/change-password', requireSession(options.authService), async (c) => {
    const sessionUser = c.get('sessionUser')
    const session = await options.authService.changePassword(
      sessionUser.id,
      await parseJson(c.req.raw, changePasswordInputSchema),
    )

    await setSessionCookie(c, session.user.id, session.sessionVersion)

    return c.json({ user: session.user })
  })

  return router
}
