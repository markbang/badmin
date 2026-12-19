import { createContext, useContext, useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import type { LoginInput, SessionUser } from '@repo/contracts'
import { toast } from 'sonner'
import { ApiError, api } from '@/lib/api'
import { useI18n } from '@/lib/i18n'

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error'

interface AuthContextValue {
  error: string | null
  login: (input: LoginInput) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  status: AuthStatus
  user: SessionUser | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  async function refreshSession() {
    try {
      setStatus((current) => (current === 'authenticated' ? current : 'loading'))
      setError(null)
      const session = await api.getSession()
      setUser(session.user)
      setStatus('authenticated')
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        setUser(null)
        setStatus('unauthenticated')
        return
      }

      const message = cause instanceof Error ? cause.message : t('auth.refreshFailed')

      setUser(null)
      setError(message)
      setStatus('error')
    }
  }

  async function login(input: LoginInput) {
    const session = await api.login(input)
    setUser(session.user)
    setError(null)
    setStatus('authenticated')
  }

  async function logout() {
    await api.logout()
    setUser(null)
    setError(null)
    setStatus('unauthenticated')
    toast.success(t('auth.logoutSuccess'))
  }

  const loadInitialSession = useEffectEvent(refreshSession)
  useEffect(() => {
    void loadInitialSession()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        error,
        login,
        logout,
        refreshSession,
        status,
        user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const value = useContext(AuthContext)

  if (!value) {
    throw new Error('useAuth 必须在 AuthProvider 内使用')
  }

  return value
}
