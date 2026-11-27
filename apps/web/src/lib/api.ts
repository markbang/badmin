import {
  authSessionSchema,
  changePasswordInputSchema,
  createRoleInputSchema,
  createUserInputSchema,
  dashboardResponseSchema,
  listRolesResponseSchema,
  listUsersResponseSchema,
  mutationResultSchema,
  resetUserPasswordInputSchema,
  roleDetailSchema,
  roleListQuerySchema,
  updateRoleInputSchema,
  updateUserInputSchema,
  userBatchActionInputSchema,
  userDetailSchema,
  userListQuerySchema,
  type ChangePasswordInput,
  type CreateRoleInput,
  type CreateUserInput,
  type LoginInput,
  type ResetUserPasswordInput,
  type RoleListQuery,
  type UpdateRoleInput,
  type UpdateUserInput,
  type UserBatchActionInput,
  type UserListQuery,
} from '@repo/contracts'
import { z, type ZodType } from 'zod'
import { clientEnv } from '@/lib/env'
import { getPreferredLocale } from '@/lib/i18n'

const okSchema = z.object({
  ok: z.boolean(),
})

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions<T> {
  body?: unknown
  method?: 'DELETE' | 'GET' | 'PATCH' | 'POST'
  query?: Record<string, boolean | number | string | null | undefined>
  schema: ZodType<T>
  signal?: AbortSignal
}

function createRequestUrl(
  path: string,
  query: RequestOptions<unknown>['query'],
) {
  const base = clientEnv.VITE_API_BASE_URL
  const url = new URL(
    `${base}${path}`,
    base.startsWith('/') ? window.location.origin : undefined,
  )

  if (!query) {
    return url.toString()
  }

  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === '') {
      continue
    }

    url.searchParams.set(key, String(value))
  }

  return url.toString()
}

async function request<T>(path: string, options: RequestOptions<T>) {
  const locale = getPreferredLocale()
  const response = await fetch(createRequestUrl(path, options.query), {
    method: options.method ?? 'GET',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      'X-Locale': locale,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: 'include',
    signal: options.signal,
  })
  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      response.status,
      typeof payload?.message === 'string'
        ? payload.message
        : locale === 'en-US'
          ? 'Request failed'
          : '请求失败',
    )
  }

  return options.schema.parse(payload)
}

export const api = {
  login(input: LoginInput) {
    return request('/auth/login', {
      method: 'POST',
      body: input,
      schema: authSessionSchema,
    })
  },

  logout() {
    return request('/auth/logout', {
      method: 'POST',
      schema: okSchema,
    })
  },

  getSession() {
    return request('/auth/session', {
      schema: authSessionSchema,
    })
  },

  changePassword(input: ChangePasswordInput) {
    return request('/auth/change-password', {
      method: 'POST',
      body: changePasswordInputSchema.parse(input),
      schema: authSessionSchema,
    })
  },

  getDashboardSummary() {
    return request('/dashboard/summary', {
      schema: dashboardResponseSchema,
    })
  },

  listUsers(query?: Partial<UserListQuery>, signal?: AbortSignal) {
    const parsedQuery = userListQuerySchema.parse(query ?? {})

    return request('/users', {
      query: parsedQuery,
      schema: listUsersResponseSchema,
      signal,
    })
  },

  createUser(input: CreateUserInput) {
    return request('/users', {
      method: 'POST',
      body: createUserInputSchema.parse(input),
      schema: userDetailSchema,
    })
  },

  updateUser(userId: string, input: UpdateUserInput) {
    return request(`/users/${userId}`, {
      method: 'PATCH',
      body: updateUserInputSchema.parse(input),
      schema: userDetailSchema,
    })
  },

  resetUserPassword(userId: string, input: ResetUserPasswordInput) {
    return request(`/users/${userId}/password`, {
      method: 'POST',
      body: resetUserPasswordInputSchema.parse(input),
      schema: mutationResultSchema,
    })
  },

  revokeUserSessions(userId: string) {
    return request(`/users/${userId}/revoke-sessions`, {
      method: 'POST',
      schema: mutationResultSchema,
    })
  },

  batchUsers(input: UserBatchActionInput) {
    return request('/users/batch', {
      method: 'POST',
      body: userBatchActionInputSchema.parse(input),
      schema: mutationResultSchema,
    })
  },

  deleteUser(userId: string) {
    return request(`/users/${userId}`, {
      method: 'DELETE',
      schema: mutationResultSchema,
    })
  },

  listRoles(query?: Partial<RoleListQuery>, signal?: AbortSignal) {
    const parsedQuery = roleListQuerySchema.parse(query ?? {})

    return request('/roles', {
      query: parsedQuery,
      schema: listRolesResponseSchema,
      signal,
    })
  },

  createRole(input: CreateRoleInput) {
    return request('/roles', {
      method: 'POST',
      body: createRoleInputSchema.parse(input),
      schema: roleDetailSchema,
    })
  },

  updateRole(roleId: string, input: UpdateRoleInput) {
    return request(`/roles/${roleId}`, {
      method: 'PATCH',
      body: updateRoleInputSchema.parse(input),
      schema: roleDetailSchema,
    })
  },

  deleteRole(roleId: string) {
    return request(`/roles/${roleId}`, {
      method: 'DELETE',
      schema: mutationResultSchema,
    })
  },
}
