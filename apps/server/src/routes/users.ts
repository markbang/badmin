import {
  createUserInputSchema,
  resetUserPasswordInputSchema,
  updateUserInputSchema,
  userBatchActionInputSchema,
  userListQuerySchema,
} from '@repo/contracts'
import { Hono } from 'hono'
import { parseJson, parseQuery } from '@/lib/request'
import type { AuthService } from '@/modules/auth/auth.service'
import type { UserService } from '@/modules/users/users.service'
import { requirePermission, requireSession, type AppEnv } from '@/middleware/session'

interface UserRouteOptions {
  authService: AuthService
  userService: UserService
}

export function createUserRoutes(options: UserRouteOptions) {
  const router = new Hono<AppEnv>()

  router.use('*', requireSession(options.authService))
  router.get('/', requirePermission('users:read'), async (c) =>
    c.json(
      await options.userService.listUsers(
        parseQuery(c.req.query(), userListQuerySchema),
      ),
    ),
  )
  router.post('/', requirePermission('users:write'), async (c) => {
    const input = await parseJson(c.req.raw, createUserInputSchema)

    return c.json(
      await options.userService.createUser({
        ...input,
        status: input.status ?? 'active',
      }),
      201,
    )
  })
  router.post('/batch', requirePermission('users:write'), async (c) =>
    c.json(
      await options.userService.batchAction(
        await parseJson(c.req.raw, userBatchActionInputSchema),
        c.get('sessionUser').id,
      ),
    ),
  )
  router.patch('/:userId', requirePermission('users:write'), async (c) =>
    c.json(
      await options.userService.updateUser(
        c.req.param('userId'),
        await parseJson(c.req.raw, updateUserInputSchema),
        c.get('sessionUser').id,
      ),
    ),
  )
  router.post('/:userId/password', requirePermission('users:write'), async (c) =>
    c.json(
      await options.userService.resetPassword(
        c.req.param('userId'),
        await parseJson(c.req.raw, resetUserPasswordInputSchema),
      ),
    ),
  )
  router.post('/:userId/revoke-sessions', requirePermission('users:write'), async (c) =>
    c.json(await options.userService.revokeSessions(c.req.param('userId'))),
  )
  router.delete('/:userId', requirePermission('users:write'), async (c) =>
    c.json(
      await options.userService.deleteUser(
        c.req.param('userId'),
        c.get('sessionUser').id,
      ),
    ),
  )

  return router
}
