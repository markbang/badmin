import { describe, expect, it, vi } from 'bun:test'
import type { RoleDetail } from '@repo/contracts'
import { createRoleService } from '@/modules/roles/roles.service'

const systemRole: RoleDetail = {
  id: '33333333-3333-4333-8333-333333333333',
  name: '超级管理员',
  slug: 'super-admin',
  description: 'system',
  isSystem: true,
  permissions: ['dashboard:view'],
  memberCount: 1,
  createdAt: new Date().toISOString(),
}

describe('createRoleService', () => {
  it('prevents changing slug on system roles', async () => {
    const service = createRoleService({
      roleRepository: {
        countRoles: vi.fn(),
        listRoles: vi.fn(),
        listPermissionDefinitions: vi.fn(),
        findRoleById: vi.fn().mockResolvedValue(systemRole),
        findRoleBySlug: vi.fn().mockResolvedValue(null),
        findRolesByIds: vi.fn(),
        createRole: vi.fn(),
        deleteRole: vi.fn(),
        updateRole: vi.fn(),
      },
    })

    await expect(
      service.updateRole(systemRole.id, {
        description: systemRole.description,
        name: systemRole.name,
        permissions: systemRole.permissions,
        slug: 'new-super-admin',
      }),
    ).rejects.toMatchObject({
      status: 400,
    })
  })
})
