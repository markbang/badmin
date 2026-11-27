import { describe, expect, it, vi } from 'bun:test'
import type { SessionUser } from '@repo/contracts'
import { createAuthService } from '@/modules/auth/auth.service'

const sessionUser: SessionUser = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Admin',
  email: 'admin@example.com',
  status: 'active',
  roles: [{ id: '22222222-2222-4222-8222-222222222222', name: 'Admin', slug: 'admin' }],
  permissions: ['dashboard:view'],
  lastLoginAt: null,
}

const authUser = {
  ...sessionUser,
  passwordHash: 'stored',
  sessionVersion: 1,
}

describe('createAuthService', () => {
  it('logs in with a valid password and refreshes session', async () => {
    const findForAuthByEmail = vi.fn().mockResolvedValue(authUser)
    const touchLastLogin = vi.fn().mockResolvedValue(undefined)
    const findSessionUserById = vi.fn().mockResolvedValue(authUser)
    const verifyPassword = vi.fn().mockResolvedValue(true)

    const service = createAuthService({
      userRepository: {
        findForAuthByEmail,
        findAuthUserById: vi.fn(),
        findSessionUserById,
        revokeSessions: vi.fn(),
        touchLastLogin,
        updatePassword: vi.fn(),
      },
      hashPassword: vi.fn(),
      verifyPassword,
    })

    await expect(
      service.login({
        email: sessionUser.email,
        password: 'ChangeMe123!',
      }),
    ).resolves.toEqual({
      sessionVersion: 1,
      user: sessionUser,
    })

    expect(touchLastLogin).toHaveBeenCalledWith(sessionUser.id)
  })

  it('rejects invalid passwords', async () => {
    const service = createAuthService({
      userRepository: {
        findForAuthByEmail: vi.fn().mockResolvedValue(authUser),
        findAuthUserById: vi.fn(),
        findSessionUserById: vi.fn(),
        revokeSessions: vi.fn(),
        touchLastLogin: vi.fn(),
        updatePassword: vi.fn(),
      },
      hashPassword: vi.fn(),
      verifyPassword: vi.fn().mockResolvedValue(false),
    })

    await expect(
      service.login({
        email: sessionUser.email,
        password: 'bad-password',
      }),
    ).rejects.toMatchObject({
      status: 401,
    })
  })
})
