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

function createService() {
  const userRepository = {
    listUsers: vi.fn(),
    listRecentUsers: vi.fn(),
    countActiveUsers: vi.fn(),
    countTotalUsers: vi.fn(),
    findUserById: vi.fn().mockResolvedValue(user),
    findUserByEmail: vi.fn().mockResolvedValue(null),
    createUser: vi.fn(),
    deleteUser: vi.fn(),
    revokeSessions: vi.fn(),
    setUserStatus: vi.fn(),
    updateUser: vi.fn().mockResolvedValue(user),
    updatePassword: vi.fn(),
  }
  const service = createUserService({
    userRepository,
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

  return { service, userRepository }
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

  it('refuses to delete or disable the signed-in user', async () => {
    const { service, userRepository } = createService()
    const forbidden = { status: 403 }

    await expect(service.deleteUser(user.id, user.id)).rejects.toMatchObject(forbidden)
    await expect(
      service.batchAction({ action: 'delete', userIds: [user.id] }, user.id),
    ).rejects.toMatchObject(forbidden)
    await expect(
      service.batchAction({ action: 'disable', userIds: [user.id] }, user.id),
    ).rejects.toMatchObject(forbidden)
    await expect(
      service.updateUser(
        user.id,
        { email: user.email, name: user.name, roleIds: [role.id], status: 'disabled' },
        user.id,
      ),
    ).rejects.toMatchObject(forbidden)

    expect(userRepository.deleteUser).not.toHaveBeenCalled()
    expect(userRepository.setUserStatus).not.toHaveBeenCalled()
    expect(userRepository.updateUser).not.toHaveBeenCalled()
  })

  it('still lets the signed-in user update their own profile or act on others', async () => {
    const { service, userRepository } = createService()
    const otherId = '66666666-6666-4666-8666-666666666666'

    await service.updateUser(
      user.id,
      { email: user.email, name: 'Renamed', roleIds: [role.id], status: 'active' },
      user.id,
    )
    await service.deleteUser(user.id, otherId)
    await service.batchAction({ action: 'revoke-sessions', userIds: [user.id] }, user.id)

    expect(userRepository.updateUser).toHaveBeenCalled()
    expect(userRepository.deleteUser).toHaveBeenCalledWith(user.id)
    expect(userRepository.revokeSessions).toHaveBeenCalledWith(user.id)
  })
})
