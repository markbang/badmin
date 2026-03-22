import { createRoleInputSchema, roleListQuerySchema, updateRoleInputSchema } from '@repo/contracts'
import { Hono } from 'hono'
import { parseJson, parseQuery } from '@/lib/request'
import type { AuthService } from '@/modules/auth/auth.service'
import type { RoleService } from '@/modules/roles/roles.service'
import { requirePermission, requireSession, type AppEnv } from '@/middleware/session'

interface RoleRouteOptions {
  authService: AuthService
  roleService: RoleService
}

export function createRoleRoutes(options: RoleRouteOptions) {
  const router = new Hono<AppEnv>()

  router.use('*', requireSession(options.authService))
  router.get('/', requirePermission('roles:read'), async (c) =>
    c.json(await options.roleService.listRoles(parseQuery(c.req.query(), roleListQuerySchema))),
  )
  router.post('/', requirePermission('roles:write'), async (c) =>
    c.json(await options.roleService.createRole(await parseJson(c.req.raw, createRoleInputSchema)), 201),
  )
  router.patch('/:roleId', requirePermission('roles:write'), async (c) =>
    c.json(
      await options.roleService.updateRole(
        c.req.param('roleId'),
        await parseJson(c.req.raw, updateRoleInputSchema),
      ),
    ),
  )
  router.delete('/:roleId', requirePermission('roles:write'), async (c) =>
    c.json(await options.roleService.deleteRole(c.req.param('roleId'))),
  )

  return router
}
