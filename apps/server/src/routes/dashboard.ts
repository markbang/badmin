import { Hono } from 'hono'
import { resolveRequestLocale } from '@/lib/i18n'
import type { DashboardService } from '@/modules/dashboard/dashboard.service'
import { requirePermission, requireSession, type AppEnv } from '@/middleware/session'
import type { AuthService } from '@/modules/auth/auth.service'

interface DashboardRouteOptions {
  authService: AuthService
  dashboardService: DashboardService
}

export function createDashboardRoutes(options: DashboardRouteOptions) {
  const router = new Hono<AppEnv>()

  router.use('*', requireSession(options.authService))
  router.use('*', requirePermission('dashboard:view'))

  router.get('/summary', async (c) =>
    c.json(await options.dashboardService.getSummary(resolveRequestLocale(c.req.raw))),
  )

  return router
}
