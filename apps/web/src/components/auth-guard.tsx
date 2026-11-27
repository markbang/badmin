import { Navigate } from '@tanstack/react-router'
import { Button } from '@repo/ui/components/button'
import { Logo } from '@repo/ui/components/logo'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@repo/ui/components/empty'
import { AdminShell } from '@/components/admin-shell'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

interface AuthGuardProps {
  children: React.ReactNode
  permission?: string
}

export function AuthGuard(props: AuthGuardProps) {
  const auth = useAuth()
  const { t } = useI18n()

  if (auth.status === 'loading') {
    return (
      <div
        aria-busy="true"
        className="flex min-h-screen items-center justify-center"
      >
        <Logo className="h-7 w-auto text-muted-foreground" />
      </div>
    )
  }

  if (auth.status === 'error') {
    return (
      <Empty className="min-h-screen">
        <EmptyHeader>
          <EmptyTitle>{t('authGuard.sessionInitFailed')}</EmptyTitle>
          {auth.error ? (
            <EmptyDescription>{auth.error}</EmptyDescription>
          ) : null}
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => auth.refreshSession()}>
            {t('authGuard.reload')}
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  if (!auth.user) {
    return <Navigate to="/login" />
  }

  if (props.permission && !auth.user.permissions.includes(props.permission)) {
    return (
      <AdminShell>
        <Empty className="min-h-[60vh]">
          <EmptyHeader>
            <EmptyTitle>{t('authGuard.noPermission')}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      </AdminShell>
    )
  }

  return <AdminShell>{props.children}</AdminShell>
}
