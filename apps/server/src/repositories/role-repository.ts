import type {
  CreateRoleInput,
  RoleListQuery,
  PermissionDefinition,
  RoleDetail,
  UpdateRoleInput,
} from '@repo/contracts'
import { PERMISSION_CATALOG } from '@repo/contracts'
import { and, count, eq, inArray, like, or, sql } from 'drizzle-orm'
import type { Db } from '@/db/client'
import { permissions, rolePermissions, roles, userRoles } from '@/db/schema'
import type { RoleRepository } from '@/domain/repositories'

function buildPermissionMap(
  rows: Array<{ roleId: string; permissionKey: string | null }>,
) {
  return rows.reduce<Record<string, string[]>>((accumulator, row) => {
    if (!row.permissionKey) {
      return accumulator
    }

    accumulator[row.roleId] ??= []
    accumulator[row.roleId].push(row.permissionKey)
    return accumulator
  }, {})
}

function buildMemberCountMap(
  rows: Array<{ roleId: string; value: number }>,
) {
  return rows.reduce<Record<string, number>>((accumulator, row) => {
    accumulator[row.roleId] = Number(row.value)
    return accumulator
  }, {})
}

async function loadPermissionRows(db: Db, roleIds: string[]) {
  if (roleIds.length === 0) {
    return []
  }

  return db
    .select({
      roleId: rolePermissions.roleId,
      permissionKey: rolePermissions.permissionKey,
    })
    .from(rolePermissions)
    .where(inArray(rolePermissions.roleId, roleIds))
}

async function loadMemberCountRows(db: Db, roleIds: string[]) {
  if (roleIds.length === 0) {
    return []
  }

  return db
    .select({
      roleId: userRoles.roleId,
      value: count(userRoles.userId),
    })
    .from(userRoles)
    .where(inArray(userRoles.roleId, roleIds))
    .groupBy(userRoles.roleId)
}

function toRoleDetail(
  role: typeof roles.$inferSelect,
  permissionsMap: Record<string, string[]>,
  memberCountMap: Record<string, number>,
): RoleDetail {
  return {
    id: role.id,
    name: role.name,
    slug: role.slug,
    description: role.description,
    isSystem: role.isSystem,
    permissions: [...new Set(permissionsMap[role.id] ?? [])],
    memberCount: memberCountMap[role.id] ?? 0,
    createdAt: role.createdAt.toISOString(),
  }
}

async function replaceRolePermissions(
  db: Db,
  roleId: string,
  permissionKeys: string[],
) {
  await db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId))

  if (permissionKeys.length === 0) {
    return
  }

  await db.insert(rolePermissions).values(
    permissionKeys.map((permissionKey) => ({
      roleId,
      permissionKey,
    })),
  )
}

function buildListWhere(query: RoleListQuery) {
  const conditions = []
  const trimmedQuery = query.q.trim()

  if (query.type === 'system') {
    conditions.push(eq(roles.isSystem, true))
  }

  if (query.type === 'custom') {
    conditions.push(eq(roles.isSystem, false))
  }

  if (trimmedQuery) {
    const pattern = `%${trimmedQuery}%`
    conditions.push(
      or(
        like(roles.name, pattern),
        like(roles.slug, pattern),
        like(roles.description, pattern),
      ),
    )
  }

  return conditions.length > 0 ? and(...conditions) : sql`1 = 1`
}

function createPagination(total: number, query: RoleListQuery) {
  return {
    page: query.page,
    pageSize: query.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  }
}

export function createRoleRepository(db: Db): RoleRepository {
  return {
    async countRoles() {
      const [result] = await db.select({ value: count() }).from(roles)
      return result?.value ?? 0
    },

    async listRoles(query) {
      const where = buildListWhere(query)
      const offset = (query.page - 1) * query.pageSize
      const [roleRows, [{ value }]] = await Promise.all([
        db
          .select()
          .from(roles)
          .where(where)
          .limit(query.pageSize)
          .offset(offset),
        db.select({ value: count() }).from(roles).where(where),
      ])
      const roleIds = roleRows.map((item) => item.id)
      const [permissionRows, memberCountRows] = await Promise.all([
        loadPermissionRows(db, roleIds),
        loadMemberCountRows(db, roleIds),
      ])
      const permissionsMap = buildPermissionMap(permissionRows)
      const memberCountMap = buildMemberCountMap(memberCountRows)

      return {
        items: roleRows.map((role) =>
          toRoleDetail(role, permissionsMap, memberCountMap),
        ),
        pagination: createPagination(value ?? 0, query),
      }
    },

    async listPermissionDefinitions() {
      const rows = await db.select().from(permissions)

      if (rows.length > 0) {
        return rows satisfies PermissionDefinition[]
      }

      return [...PERMISSION_CATALOG]
    },

    async findRoleById(roleId) {
      const role = await db.query.roles.findFirst({
        where: eq(roles.id, roleId),
      })

      if (!role) {
        return null
      }

      const [permissionRows, memberCountRows] = await Promise.all([
        loadPermissionRows(db, [role.id]),
        loadMemberCountRows(db, [role.id]),
      ])

      return toRoleDetail(
        role,
        buildPermissionMap(permissionRows),
        buildMemberCountMap(memberCountRows),
      )
    },

    async findRoleBySlug(slug) {
      const role = await db.query.roles.findFirst({
        where: eq(roles.slug, slug),
      })

      return role ? this.findRoleById(role.id) : null
    },

    async findRolesByIds(roleIds) {
      if (roleIds.length === 0) {
        return []
      }

      return db
        .select({
          id: roles.id,
          name: roles.name,
          slug: roles.slug,
        })
        .from(roles)
        .where(inArray(roles.id, roleIds))
    },

    async createRole(payload: CreateRoleInput) {
      const [role] = await db
        .insert(roles)
        .values({
          name: payload.name,
          slug: payload.slug,
          description: payload.description,
        })
        .returning()

      await replaceRolePermissions(db, role.id, payload.permissions)

      const created = await this.findRoleById(role.id)

      if (!created) {
        throw new Error('创建角色后无法重新加载角色信息')
      }

      return created
    },

    async updateRole(roleId, payload: UpdateRoleInput) {
      await db
        .update(roles)
        .set({
          name: payload.name,
          slug: payload.slug,
          description: payload.description,
          updatedAt: new Date(),
        })
        .where(eq(roles.id, roleId))

      await replaceRolePermissions(db, roleId, payload.permissions)

      const updated = await this.findRoleById(roleId)

      if (!updated) {
        throw new Error('更新角色后无法重新加载角色信息')
      }

      return updated
    },

    async deleteRole(roleId) {
      await db.delete(roles).where(eq(roles.id, roleId))
    },
  }
}
