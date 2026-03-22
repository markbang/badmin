import type { SessionUser, UserDetail } from '@repo/contracts'
import { eq, inArray } from 'drizzle-orm'
import type { Db } from '@/db/client'
import { rolePermissions, roles, userRoles, users } from '@/db/schema'
import type { AuthSessionRecord } from '@/domain/repositories'

export function asIsoDate(value: Date | null) {
  return value ? value.toISOString() : null
}

export function buildRoleMap<T extends { userId: string; roleId: string; roleName: string; roleSlug: string }>(
  rows: T[],
) {
  return rows.reduce<Record<string, SessionUser['roles']>>((accumulator, row) => {
    accumulator[row.userId] ??= []
    accumulator[row.userId].push({
      id: row.roleId,
      name: row.roleName,
      slug: row.roleSlug,
    })
    return accumulator
  }, {})
}

export function buildPermissionMap(
  rows: Array<{ userId: string; permissionKey: string | null }>,
) {
  return rows.reduce<Record<string, string[]>>((accumulator, row) => {
    if (!row.permissionKey) {
      return accumulator
    }

    accumulator[row.userId] ??= []
    accumulator[row.userId].push(row.permissionKey)
    return accumulator
  }, {})
}

export async function loadRoleRows(db: Db, userIds: string[]) {
  if (userIds.length === 0) {
    return []
  }

  return db
    .select({
      userId: userRoles.userId,
      roleId: roles.id,
      roleName: roles.name,
      roleSlug: roles.slug,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(inArray(userRoles.userId, userIds))
}

export async function loadPermissionRows(db: Db, userIds: string[]) {
  if (userIds.length === 0) {
    return []
  }

  return db
    .select({
      userId: userRoles.userId,
      permissionKey: rolePermissions.permissionKey,
    })
    .from(userRoles)
    .leftJoin(rolePermissions, eq(userRoles.roleId, rolePermissions.roleId))
    .where(inArray(userRoles.userId, userIds))
}

export function toAuthSessionRecord(
  user: typeof users.$inferSelect,
  rolesMap: Record<string, SessionUser['roles']>,
  permissionsMap: Record<string, string[]>,
): AuthSessionRecord {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.status,
    roles: rolesMap[user.id] ?? [],
    permissions: [...new Set(permissionsMap[user.id] ?? [])],
    lastLoginAt: asIsoDate(user.lastLoginAt),
    sessionVersion: user.sessionVersion,
  }
}

export function toUserDetail(
  user: typeof users.$inferSelect,
  rolesMap: Record<string, SessionUser['roles']>,
): UserDetail {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.status,
    roles: rolesMap[user.id] ?? [],
    createdAt: user.createdAt.toISOString(),
    lastLoginAt: asIsoDate(user.lastLoginAt),
  }
}

export async function replaceUserRoles(db: Db, userId: string, roleIds: string[]) {
  await db.delete(userRoles).where(eq(userRoles.userId, userId))

  if (roleIds.length === 0) {
    return
  }

  await db.insert(userRoles).values(
    roleIds.map((roleId) => ({
      userId,
      roleId,
    })),
  )
}
