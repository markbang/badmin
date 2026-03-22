import type { CreateRoleInput, MutationResult, RoleListQuery, UpdateRoleInput } from '@repo/contracts'
import type { RoleRepository } from '@/domain/repositories'
import { LocalizedHTTPException } from '@/lib/i18n'

interface RoleServiceOptions {
  roleRepository: RoleRepository
}

export function createRoleService(options: RoleServiceOptions) {
  return {
    async listRoles(query: RoleListQuery) {
      const [result, permissions] = await Promise.all([
        options.roleRepository.listRoles(query),
        options.roleRepository.listPermissionDefinitions(),
      ])

      return { ...result, permissions }
    },

    async createRole(input: CreateRoleInput) {
      const duplicated = await options.roleRepository.findRoleBySlug(input.slug)

      if (duplicated) {
        throw new LocalizedHTTPException(409, 'roles.slugExists')
      }

      return options.roleRepository.createRole(input)
    },

    async updateRole(roleId: string, input: UpdateRoleInput) {
      const current = await options.roleRepository.findRoleById(roleId)

      if (!current) {
        throw new LocalizedHTTPException(404, 'roles.notFound')
      }

      if (current.isSystem && current.slug !== input.slug) {
        throw new LocalizedHTTPException(400, 'roles.invalidSlugChange')
      }

      const duplicated = await options.roleRepository.findRoleBySlug(input.slug)

      if (duplicated && duplicated.id !== roleId) {
        throw new LocalizedHTTPException(409, 'roles.slugExists')
      }

      return options.roleRepository.updateRole(roleId, input)
    },

    async deleteRole(roleId: string): Promise<MutationResult> {
      const current = await options.roleRepository.findRoleById(roleId)

      if (!current) {
        throw new LocalizedHTTPException(404, 'roles.notFound')
      }

      if (current.isSystem) {
        throw new LocalizedHTTPException(400, 'roles.cannotDeleteSystem')
      }

      if (current.memberCount > 0) {
        throw new LocalizedHTTPException(400, 'roles.hasMembers')
      }

      await options.roleRepository.deleteRole(roleId)

      return {
        affected: 1,
        ok: true,
      }
    },
  }
}

export type RoleService = ReturnType<typeof createRoleService>
