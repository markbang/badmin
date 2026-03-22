import { eq } from 'drizzle-orm'
import { PERMISSION_CATALOG } from '@repo/contracts'
import { env } from '@/config/env'
import { createDatabaseClient, createDb } from '@/db/client'
import { permissions, rolePermissions, roles, userRoles, users } from '@/db/schema'
import { hashPassword } from '@/lib/password'
import { DEFAULT_ROLE_BLUEPRINTS } from '@/lib/roles'

async function ensurePermissions(db: ReturnType<typeof createDb>) {
  for (const permission of PERMISSION_CATALOG) {
    await db
      .insert(permissions)
      .values(permission)
      .onConflictDoUpdate({
        target: permissions.key,
        set: {
          group: permission.group,
          label: permission.label,
        },
      })
  }
}

async function ensureRoles(db: ReturnType<typeof createDb>) {
  for (const blueprint of DEFAULT_ROLE_BLUEPRINTS) {
    const existingRole = await db.query.roles.findFirst({
      where: eq(roles.slug, blueprint.slug),
    })

    const [role] =
      existingRole
        ? await db
            .update(roles)
            .set({
              description: blueprint.description,
              isSystem: blueprint.isSystem,
              name: blueprint.name,
              updatedAt: new Date(),
            })
            .where(eq(roles.id, existingRole.id))
            .returning()
        : await db
            .insert(roles)
            .values({
              description: blueprint.description,
              isSystem: blueprint.isSystem,
              name: blueprint.name,
              slug: blueprint.slug,
            })
            .returning()

    await db.delete(rolePermissions).where(eq(rolePermissions.roleId, role.id))
    await db.insert(rolePermissions).values(
      blueprint.permissions.map((permissionKey) => ({
        roleId: role.id,
        permissionKey,
      })),
    )
  }
}

async function ensureAdminUser(db: ReturnType<typeof createDb>) {
  const superAdminRole = await db.query.roles.findFirst({
    where: eq(roles.slug, 'super-admin'),
  })

  if (!superAdminRole) {
    throw new Error('缺少 super-admin 角色，无法完成 seed')
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, env.SEED_ADMIN_EMAIL),
  })

  const [user] =
    existingUser
      ? await db
          .update(users)
          .set({
            name: '系统管理员',
            passwordHash: await hashPassword(env.SEED_ADMIN_PASSWORD),
            status: 'active',
            updatedAt: new Date(),
          })
          .where(eq(users.id, existingUser.id))
          .returning()
      : await db
          .insert(users)
          .values({
            email: env.SEED_ADMIN_EMAIL,
            name: '系统管理员',
            passwordHash: await hashPassword(env.SEED_ADMIN_PASSWORD),
            status: 'active',
          })
          .returning()

  await db.delete(userRoles).where(eq(userRoles.userId, user.id))
  await db.insert(userRoles).values({
    userId: user.id,
    roleId: superAdminRole.id,
  })
}

async function main() {
  const databaseClient = createDatabaseClient(env.DB_FILE_NAME)
  const db = createDb(databaseClient)

  await ensurePermissions(db)
  await ensureRoles(db)
  await ensureAdminUser(db)

  databaseClient.close()
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
