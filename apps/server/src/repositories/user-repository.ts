import type { UpdateUserInput, UserListQuery } from '@repo/contracts'
import { and, count, desc, eq, like, or, sql } from 'drizzle-orm'
import type { Db } from '@/db/client'
import { users } from '@/db/schema'
import type { AuthUserRecord, AuthUserRepository, UserRepository } from '@/domain/repositories'
import {
  buildPermissionMap,
  buildRoleMap,
  loadPermissionRows,
  loadRoleRows,
  replaceUserRoles,
  toAuthSessionRecord,
  toUserDetail,
} from '@/repositories/user-repository.shared'

function buildListWhere(query: UserListQuery) {
  const conditions = []
  const trimmedQuery = query.q.trim()

  if (query.status !== 'all') {
    conditions.push(eq(users.status, query.status))
  }

  if (trimmedQuery) {
    const pattern = `%${trimmedQuery}%`
    conditions.push(or(like(users.name, pattern), like(users.email, pattern)))
  }

  return conditions.length > 0 ? and(...conditions) : sql`1 = 1`
}

function createPagination(total: number, query: UserListQuery) {
  return {
    page: query.page,
    pageSize: query.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  }
}

async function loadSessionRecord(db: Db, user: typeof users.$inferSelect) {
  const [roleRows, permissionRows] = await Promise.all([
    loadRoleRows(db, [user.id]),
    loadPermissionRows(db, [user.id]),
  ])

  return toAuthSessionRecord(
    user,
    buildRoleMap(roleRows),
    buildPermissionMap(permissionRows),
  )
}

export function createUserRepository(db: Db): UserRepository & AuthUserRepository {
  return {
    async findForAuthByEmail(email) {
      const user = await db.query.users.findFirst({
        where: eq(users.email, email),
      })

      if (!user) {
        return null
      }

      return {
        ...(await loadSessionRecord(db, user)),
        passwordHash: user.passwordHash,
      }
    },

    async findAuthUserById(userId) {
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
      })

      if (!user) {
        return null
      }

      return {
        ...(await loadSessionRecord(db, user)),
        passwordHash: user.passwordHash,
      }
    },

    async findSessionUserById(userId) {
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
      })

      return user ? loadSessionRecord(db, user) : null
    },

    async touchLastLogin(userId) {
      await db
        .update(users)
        .set({
          lastLoginAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
    },

    async revokeSessions(userId) {
      await db
        .update(users)
        .set({
          sessionVersion: sql`${users.sessionVersion} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
    },

    async updatePassword(userId, payload) {
      await db
        .update(users)
        .set({
          passwordHash: payload.passwordHash,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
    },

    async listUsers(query) {
      const where = buildListWhere(query)
      const offset = (query.page - 1) * query.pageSize
      const [userRows, [{ value }]] = await Promise.all([
        db
          .select()
          .from(users)
          .where(where)
          .orderBy(desc(users.createdAt))
          .limit(query.pageSize)
          .offset(offset),
        db.select({ value: count() }).from(users).where(where),
      ])
      const roleRows = await loadRoleRows(
        db,
        userRows.map((item) => item.id),
      )

      return {
        items: userRows.map((user) => toUserDetail(user, buildRoleMap(roleRows))),
        pagination: createPagination(value ?? 0, query),
      }
    },

    async listRecentUsers(limit) {
      const userRows = await db
        .select()
        .from(users)
        .orderBy(desc(users.lastLoginAt), desc(users.createdAt))
        .limit(limit)
      const roleRows = await loadRoleRows(
        db,
        userRows.map((item) => item.id),
      )
      const rolesMap = buildRoleMap(roleRows)

      return userRows.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        roleNames: (rolesMap[user.id] ?? []).map((role) => role.name),
        lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      }))
    },

    async countActiveUsers() {
      const [result] = await db
        .select({ value: count() })
        .from(users)
        .where(eq(users.status, 'active'))

      return result?.value ?? 0
    },

    async countTotalUsers() {
      const [result] = await db.select({ value: count() }).from(users)

      return result?.value ?? 0
    },

    async findUserById(userId) {
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
      })

      if (!user) {
        return null
      }

      const roleRows = await loadRoleRows(db, [user.id])
      return toUserDetail(user, buildRoleMap(roleRows))
    },

    async findUserByEmail(email) {
      const user = await db.query.users.findFirst({
        where: eq(users.email, email),
      })

      if (!user) {
        return null
      }

      const roleRows = await loadRoleRows(db, [user.id])
      return toUserDetail(user, buildRoleMap(roleRows))
    },

    async createUser(payload) {
      const [user] = await db
        .insert(users)
        .values({
          email: payload.email,
          name: payload.name,
          passwordHash: payload.passwordHash,
          status: payload.status,
        })
        .returning()

      await replaceUserRoles(db, user.id, payload.roleIds)
      const created = await this.findUserById(user.id)

      if (!created) {
        throw new Error('创建用户后无法重新加载用户信息')
      }

      return created
    },

    async updateUser(userId, payload: UpdateUserInput) {
      await db
        .update(users)
        .set({
          email: payload.email,
          name: payload.name,
          status: payload.status,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))

      await replaceUserRoles(db, userId, payload.roleIds)

      const updated = await this.findUserById(userId)

      if (!updated) {
        throw new Error('更新用户后无法重新加载用户信息')
      }

      return updated
    },

    async setUserStatus(userId, status) {
      await db
        .update(users)
        .set({
          status,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
    },

    async deleteUser(userId) {
      await db.delete(users).where(eq(users.id, userId))
    },
  }
}
