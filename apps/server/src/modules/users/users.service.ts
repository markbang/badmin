import type {
  CreateUserInput,
  MutationResult,
  ResetUserPasswordInput,
  UpdateUserInput,
  UserBatchActionInput,
  UserDetail,
  UserListQuery,
} from '@repo/contracts'
import type { RoleRepository, UserRepository } from '@/domain/repositories'
import { LocalizedHTTPException } from '@/lib/i18n'

interface UserServiceOptions {
  userRepository: UserRepository
  roleRepository: RoleRepository
  hashPassword: (password: string) => Promise<string>
}

async function assertRoleIdsExist(
  roleRepository: RoleRepository,
  roleIds: string[],
) {
  const roles = await roleRepository.findRolesByIds(roleIds)

  if (roles.length !== roleIds.length) {
    throw new LocalizedHTTPException(400, 'users.invalidRoleIds')
  }
}

async function assertUserExists(
  userRepository: UserRepository,
  userId: string,
) {
  const user = await userRepository.findUserById(userId)

  if (!user) {
    throw new LocalizedHTTPException(404, 'users.notFound')
  }

  return user
}

async function assertUsersExist(
  userRepository: UserRepository,
  userIds: string[],
) {
  const users = await Promise.all(
    userIds.map((userId) => userRepository.findUserById(userId)),
  )
  const missingUser = users.find((user) => !user)

  if (missingUser === undefined) {
    return
  }

  throw new LocalizedHTTPException(404, 'users.missingUsers')
}

function assertNotSelf(actorId: string, userIds: string[]) {
  if (userIds.includes(actorId)) {
    throw new LocalizedHTTPException(403, 'users.cannotRemoveSelf')
  }
}

function createMutationResult(affected: number): MutationResult {
  return {
    affected,
    ok: true,
  }
}

async function runBatchAction(
  userRepository: UserRepository,
  input: UserBatchActionInput,
) {
  if (input.action === 'activate') {
    await Promise.all(input.userIds.map((userId) => userRepository.setUserStatus(userId, 'active')))
    return
  }

  if (input.action === 'disable') {
    await Promise.all(input.userIds.map((userId) => userRepository.setUserStatus(userId, 'disabled')))
    await Promise.all(input.userIds.map((userId) => userRepository.revokeSessions(userId)))
    return
  }

  if (input.action === 'revoke-sessions') {
    await Promise.all(input.userIds.map((userId) => userRepository.revokeSessions(userId)))
    return
  }

  await Promise.all(input.userIds.map((userId) => userRepository.deleteUser(userId)))
}

export function createUserService(options: UserServiceOptions) {
  return {
    async listUsers(query: UserListQuery) {
      return options.userRepository.listUsers(query)
    },

    async createUser(input: CreateUserInput): Promise<UserDetail> {
      const duplicated = await options.userRepository.findUserByEmail(input.email)

      if (duplicated) {
        throw new LocalizedHTTPException(409, 'users.emailExists')
      }

      await assertRoleIdsExist(options.roleRepository, input.roleIds)

      return options.userRepository.createUser({
        email: input.email,
        name: input.name,
        passwordHash: await options.hashPassword(input.password),
        roleIds: input.roleIds,
        status: input.status,
      })
    },

    async updateUser(
      userId: string,
      input: UpdateUserInput,
      actorId: string,
    ): Promise<UserDetail> {
      if (input.status === 'disabled') {
        assertNotSelf(actorId, [userId])
      }

      const current = await options.userRepository.findUserById(userId)

      if (!current) {
        throw new LocalizedHTTPException(404, 'users.notFound')
      }

      const duplicated = await options.userRepository.findUserByEmail(input.email)

      if (duplicated && duplicated.id !== userId) {
        throw new LocalizedHTTPException(409, 'users.emailExists')
      }

      await assertRoleIdsExist(options.roleRepository, input.roleIds)

      const updated = await options.userRepository.updateUser(userId, input)

      if (current.status !== 'disabled' && input.status === 'disabled') {
        await options.userRepository.revokeSessions(userId)
      }

      return updated
    },

    async resetPassword(
      userId: string,
      input: ResetUserPasswordInput,
    ): Promise<MutationResult> {
      await assertUserExists(options.userRepository, userId)
      await options.userRepository.updatePassword(userId, {
        nextPassword: input.nextPassword,
        passwordHash: await options.hashPassword(input.nextPassword),
      })

      if (input.revokeSessions) {
        await options.userRepository.revokeSessions(userId)
      }

      return createMutationResult(1)
    },

    async revokeSessions(userId: string): Promise<MutationResult> {
      await assertUserExists(options.userRepository, userId)
      await options.userRepository.revokeSessions(userId)
      return createMutationResult(1)
    },

    async deleteUser(userId: string, actorId: string): Promise<MutationResult> {
      assertNotSelf(actorId, [userId])
      await assertUserExists(options.userRepository, userId)
      await options.userRepository.deleteUser(userId)
      return createMutationResult(1)
    },

    async batchAction(
      input: UserBatchActionInput,
      actorId: string,
    ): Promise<MutationResult> {
      const userIds = [...new Set(input.userIds)]

      if (input.action === 'delete' || input.action === 'disable') {
        assertNotSelf(actorId, userIds)
      }

      await assertUsersExist(options.userRepository, userIds)
      await runBatchAction(options.userRepository, {
        ...input,
        userIds,
      })

      return createMutationResult(userIds.length)
    },
  }
}

export type UserService = ReturnType<typeof createUserService>
