import { describe, expect, it, vi } from 'bun:test'
import type { RoleDetail, UserDetail } from '@repo/contracts'
import { createUserService } from '@/modules/users/users.service'

const role: RoleDetail = {
  id: '44444444-4444-4444-8444-444444444444',
  name: '管理员',
  slug: 'admin',
  description: 'admin role',
  isSystem: true,
  permissions: ['users:write'],
  memberCount: 1,
  createdAt: new Date().toISOString(),
}

const user: UserDetail = {
  id: '55555555-5555-4555-8555-555555555555',
  name: 'Existing',
  email: 'existing@example.com',
  status: 'active',
  roles: [{ id: role.id, name: role.name, slug: role.slug }],
  createdAt: new Date().toISOString(),
  lastLoginAt: null,
}

describe('createUserService', () => {
  it('rejects duplicated emails on create', async () => {
    const service = createUserService({
      userRepository: {
        listUsers: vi.fn(),
        listRecentUsers: vi.fn(),
        countActiveUsers: vi.fn(),
        countTotalUsers: vi.fn(),
        findUserById: vi.fn(),
        findUserByEmail: vi.fn().mockResolvedValue(user),
        createUser: vi.fn(),
        deleteUser: vi.fn(),
        revokeSessions: vi.fn(),
        setUserStatus: vi.fn(),
        updateUser: vi.fn(),
        updatePassword: vi.fn(),
      },
      roleRepository: {
        countRoles: vi.fn(),
        listRoles: vi.fn(),
        listPermissionDefinitions: vi.fn(),
        findRoleById: vi.fn(),
        findRoleBySlug: vi.fn(),
        findRolesByIds: vi.fn().mockResolvedValue([{ id: role.id, name: role.name, slug: role.slug }]),
        createRole: vi.fn(),
        deleteRole: vi.fn(),
        updateRole: vi.fn(),
      },
      hashPassword: vi.fn(),
    })

    await expect(
      service.createUser({
        email: user.email,
        name: 'Another',
        password: 'ChangeMe123!',
        roleIds: [role.id],
        status: 'active',
      }),
    ).rejects.toMatchObject({
      status: 409,
    })
  })
})
