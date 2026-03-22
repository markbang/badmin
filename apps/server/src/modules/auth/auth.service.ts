import type { AuthSession, ChangePasswordInput, LoginInput } from '@repo/contracts'
import type { AuthUserRepository } from '@/domain/repositories'
import { LocalizedHTTPException } from '@/lib/i18n'
import type { SessionCookiePayload } from '@/middleware/session'

interface AuthServiceOptions {
  userRepository: AuthUserRepository
  hashPassword: (password: string) => Promise<string>
  verifyPassword: (password: string, storedHash: string) => Promise<boolean>
}

interface AuthenticatedSession extends AuthSession {
  sessionVersion: number
}

function toAuthSession(user: Awaited<ReturnType<AuthUserRepository['findSessionUserById']>>) {
  if (!user) {
    return null
  }

  return {
    user: {
      email: user.email,
      id: user.id,
      lastLoginAt: user.lastLoginAt,
      name: user.name,
      permissions: user.permissions,
      roles: user.roles,
      status: user.status,
    },
    sessionVersion: user.sessionVersion,
  } satisfies AuthenticatedSession
}

export function createAuthService(options: AuthServiceOptions) {
  return {
    async getSession(payload: SessionCookiePayload): Promise<AuthSession | null> {
      const user = await options.userRepository.findSessionUserById(payload.userId)

      if (!user || user.status !== 'active' || user.sessionVersion !== payload.sessionVersion) {
        return null
      }

      return { user }
    },

    async login(input: LoginInput): Promise<AuthenticatedSession> {
      const user = await options.userRepository.findForAuthByEmail(input.email)

      if (!user) {
        throw new LocalizedHTTPException(401, 'auth.invalidCredentials')
      }

      if (user.status !== 'active') {
        throw new LocalizedHTTPException(403, 'auth.accountDisabled')
      }

      const valid = await options.verifyPassword(input.password, user.passwordHash)

      if (!valid) {
        throw new LocalizedHTTPException(401, 'auth.invalidCredentials')
      }

      await options.userRepository.touchLastLogin(user.id)

      const session = await options.userRepository.findSessionUserById(user.id)

      if (!session) {
        throw new LocalizedHTTPException(500, 'auth.sessionCreateFailed')
      }

      const authenticatedSession = toAuthSession(session)

      if (!authenticatedSession) {
        throw new LocalizedHTTPException(500, 'auth.sessionCreateFailed')
      }

      return authenticatedSession
    },

    async changePassword(
      userId: string,
      input: ChangePasswordInput,
    ): Promise<AuthenticatedSession> {
      const user = await options.userRepository.findAuthUserById(userId)

      if (!user) {
        throw new LocalizedHTTPException(404, 'users.notFound')
      }

      const valid = await options.verifyPassword(input.currentPassword, user.passwordHash)

      if (!valid) {
        throw new LocalizedHTTPException(400, 'auth.wrongCurrentPassword')
      }

      await options.userRepository.updatePassword(userId, {
        nextPassword: input.nextPassword,
        passwordHash: await options.hashPassword(input.nextPassword),
      })
      await options.userRepository.revokeSessions(userId)

      const session = toAuthSession(
        await options.userRepository.findSessionUserById(userId),
      )

      if (!session) {
        throw new LocalizedHTTPException(500, 'auth.passwordRefreshFailed')
      }

      return session
    },
  }
}

export type AuthService = ReturnType<typeof createAuthService>
