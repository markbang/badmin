import { Navigate } from '@tanstack/react-router'
import { Button } from '@repo/ui/components/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@repo/ui/components/empty'
import { AlertTriangle, ShieldAlert } from 'lucide-react'
import { AdminShell } from '@/components/admin-shell'
import { LoadingCard } from '@/components/loading-card'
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
      <AdminShell>
        <LoadingCard />
      </AdminShell>
    )
  }

  if (auth.status === 'error') {
    return (
      <AdminShell>
        <Empty className="min-h-[60vh] rounded-xl border-border bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertTriangle aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{t('authGuard.sessionInitFailed')}</EmptyTitle>
            <EmptyDescription>
              {auth.error ?? t('authGuard.sessionInitFailedDescription')}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => void auth.refreshSession()}>{t('authGuard.reload')}</Button>
          </EmptyContent>
        </Empty>
      </AdminShell>
    )
  }

  if (!auth.user) {
    return <Navigate to="/login" />
  }

  if (props.permission && !auth.user.permissions.includes(props.permission)) {
    return (
      <AdminShell>
        <Empty className="min-h-[60vh] rounded-xl border-border bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShieldAlert aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{t('authGuard.noPermission')}</EmptyTitle>
            <EmptyDescription>
              {t('authGuard.noPermissionDescription')}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </AdminShell>
    )
  }

  return <AdminShell>{props.children}</AdminShell>
}
