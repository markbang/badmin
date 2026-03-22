import { z } from 'zod'

export const dashboardMetricSchema = z.object({
  label: z.string(),
  value: z.number().int(),
  trend: z.string(),
})

export const paginationSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().positive(),
})

export const dashboardResponseSchema = z.object({
  metrics: z.array(dashboardMetricSchema),
  recentUsers: z.array(
    z.object({
      id: z.string().uuid(),
      name: z.string(),
      email: z.string().email(),
      roleNames: z.array(z.string()),
      lastLoginAt: z.string().datetime().nullable(),
    }),
  ),
})

export const permissionSchema = z.object({
  key: z.string(),
  label: z.string(),
  group: z.string(),
})

export const roleDetailSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(2),
  isSystem: z.boolean(),
  permissions: z.array(z.string()),
  memberCount: z.number().int(),
  createdAt: z.string().datetime(),
})

export const userDetailSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2),
  email: z.string().email(),
  status: z.enum(['active', 'disabled']),
  roles: z.array(roleDetailSchema.pick({ id: true, name: true, slug: true })),
  createdAt: z.string().datetime(),
  lastLoginAt: z.string().datetime().nullable(),
})

export const userListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().default(''),
  status: z.enum(['all', 'active', 'disabled']).default('all'),
})

export const roleListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().default(''),
  type: z.enum(['all', 'system', 'custom']).default('all'),
})

export const listUsersResponseSchema = z.object({
  items: z.array(userDetailSchema),
  pagination: paginationSchema,
})

export const listRolesResponseSchema = z.object({
  items: z.array(roleDetailSchema),
  permissions: z.array(permissionSchema),
  pagination: paginationSchema,
})

export const createUserInputSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  roleIds: z.array(z.string().uuid()).min(1),
  status: z.enum(['active', 'disabled']).default('active'),
})

export const updateUserInputSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  roleIds: z.array(z.string().uuid()).min(1),
  status: z.enum(['active', 'disabled']),
})

export const resetUserPasswordInputSchema = z.object({
  nextPassword: z.string().min(8),
  revokeSessions: z.boolean().default(true),
})

export const userBatchActionInputSchema = z.object({
  action: z.enum(['activate', 'disable', 'revoke-sessions', 'delete']),
  userIds: z.array(z.string().uuid()).min(1).max(100),
})

export const mutationResultSchema = z.object({
  affected: z.number().int().nonnegative(),
  ok: z.literal(true),
})

export const createRoleInputSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  description: z.string().min(2),
  permissions: z.array(z.string()).min(1),
})

export const updateRoleInputSchema = createRoleInputSchema.extend({
  isSystem: z.boolean().optional(),
})

export type DashboardResponse = z.infer<typeof dashboardResponseSchema>
export type PermissionDefinition = z.infer<typeof permissionSchema>
export type RoleDetail = z.infer<typeof roleDetailSchema>
export type UserDetail = z.infer<typeof userDetailSchema>
export type Pagination = z.infer<typeof paginationSchema>
export type ListUsersResponse = z.infer<typeof listUsersResponseSchema>
export type ListRolesResponse = z.infer<typeof listRolesResponseSchema>
export type UserListQuery = z.infer<typeof userListQuerySchema>
export type RoleListQuery = z.infer<typeof roleListQuerySchema>
export type CreateUserInput = z.infer<typeof createUserInputSchema>
export type UpdateUserInput = z.infer<typeof updateUserInputSchema>
export type ResetUserPasswordInput = z.infer<typeof resetUserPasswordInputSchema>
export type UserBatchActionInput = z.infer<typeof userBatchActionInputSchema>
export type MutationResult = z.infer<typeof mutationResultSchema>
export type CreateRoleInput = z.infer<typeof createRoleInputSchema>
export type UpdateRoleInput = z.infer<typeof updateRoleInputSchema>
