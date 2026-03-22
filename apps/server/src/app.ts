import { HTTPException } from 'hono/http-exception'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { ZodError } from 'zod'
import { env } from '@/config/env'
import { createDatabaseClient, createDb } from '@/db/client'
import { createAuthService } from '@/modules/auth/auth.service'
import { createDashboardService } from '@/modules/dashboard/dashboard.service'
import { createRoleService } from '@/modules/roles/roles.service'
import { createUserService } from '@/modules/users/users.service'
import { verifyPassword, hashPassword } from '@/lib/password'
import { LocalizedHTTPException, resolveRequestLocale, translate } from '@/lib/i18n'
import { createRoleRepository } from '@/repositories/role-repository'
import { createUserRepository } from '@/repositories/user-repository'
import { createAuthRoutes } from '@/routes/auth'
import { createDashboardRoutes } from '@/routes/dashboard'
import { createHealthRoutes } from '@/routes/health'
import { createRoleRoutes } from '@/routes/roles'
import { createUserRoutes } from '@/routes/users'

export function createApp() {
  const databaseClient = createDatabaseClient(env.DB_FILE_NAME)
  const db = createDb(databaseClient)

  const roleRepository = createRoleRepository(db)
  const userRepository = createUserRepository(db)

  const authService = createAuthService({
    hashPassword,
    userRepository,
    verifyPassword,
  })
  const userService = createUserService({
    userRepository,
    roleRepository,
    hashPassword,
  })
  const roleService = createRoleService({
    roleRepository,
  })
  const dashboardService = createDashboardService({
    roleRepository,
    userRepository,
  })

  const app = new Hono()

  app.use(
    '*',
    cors({
      origin: env.WEB_ORIGIN,
      allowHeaders: ['Content-Type', 'X-Locale'],
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      credentials: true,
    }),
  )

  app.route('/health', createHealthRoutes())
  app.route('/auth', createAuthRoutes({ authService }))
  app.route('/dashboard', createDashboardRoutes({ authService, dashboardService }))
  app.route('/users', createUserRoutes({ authService, userService }))
  app.route('/roles', createRoleRoutes({ authService, roleService }))

  app.notFound((c) =>
    c.json(
      { message: translate(resolveRequestLocale(c.req.raw), 'common.notFound') },
      404,
    ),
  )

  app.onError((error, c) => {
    const locale = resolveRequestLocale(c.req.raw)

    if (error instanceof LocalizedHTTPException) {
      return c.json(
        { message: translate(locale, error.messageKey, error.params) },
        error.status,
      )
    }

    if (error instanceof HTTPException) {
      return c.json({ message: error.message }, error.status)
    }

    if (error instanceof ZodError) {
      return c.json(
        {
          message:
            error.issues[0]?.message
            ?? translate(locale, 'validation.invalid'),
        },
        400,
      )
    }

    console.error(error)
    return c.json({ message: translate(locale, 'common.internalError') }, 500)
  })

  return app
}
