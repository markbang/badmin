import { Link } from '@tanstack/react-router'
import {
  Activity,
  LayoutDashboard,
  LogOut,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type { SessionUser } from '@repo/contracts'
import { Avatar, AvatarFallback } from '@repo/ui/components/avatar'
import { Button } from '@repo/ui/components/button'
import { Separator } from '@repo/ui/components/separator'
import { cn } from '@repo/ui/lib/utils'
import { formatRoleReferenceName, useI18n } from '@/lib/i18n'

export const navigation = [
  {
    icon: LayoutDashboard,
    labelKey: 'navigation.dashboard',
    permission: 'dashboard:view',
    summaryKey: 'navigation.summary.dashboard',
    to: '/',
  },
  {
    icon: Users,
    labelKey: 'navigation.users',
    permission: 'users:read',
    summaryKey: 'navigation.summary.users',
    to: '/users',
  },
  {
    icon: ShieldCheck,
    labelKey: 'navigation.roles',
    permission: 'roles:read',
    summaryKey: 'navigation.summary.roles',
    to: '/roles',
  },
  {
    icon: Palette,
    labelKey: 'navigation.settings',
    permission: 'settings:write',
    summaryKey: 'navigation.summary.settings',
    to: '/settings',
  },
] as const

export type NavigationItem = (typeof navigation)[number]

function isActivePath(pathname: string, target: string) {
  if (target === '/') {
    return pathname === target
  }

  return pathname === target || pathname.startsWith(`${target}/`)
}

export function getActiveNavigationItem(
  pathname: string,
  items: ReadonlyArray<NavigationItem>,
) {
  return items.find((item) => isActivePath(pathname, item.to))
}

export function getNavigationSummary(pathname: string) {
  return (
    navigation.find((item) => isActivePath(pathname, item.to))?.summaryKey ??
    navigation[0].summaryKey
  )
}

export function getVisibleNavigation(permissionKeys: ReadonlyArray<string>) {
  return navigation.filter((item) => permissionKeys.includes(item.permission))
}

export function NavigationContent({
  className,
  initials,
  items,
  onNavigate,
  onLogout,
  pathname,
  roleLabel,
  userName,
  userRoles,
}: {
  className?: string
  initials: string
  items: ReadonlyArray<NavigationItem>
  onNavigate?: () => void
  onLogout: () => void
  pathname: string
  roleLabel: string
  userName: string
  userRoles: SessionUser['roles']
}) {
  const { locale, t } = useI18n()
  const currentRoleLabel =
    userRoles
      .map((role) => formatRoleReferenceName(locale, role))
      .join(' / ') || roleLabel

  return (
    <div
      className={cn(
        'glass-panel flex h-full flex-col gap-6 rounded-xl border border-sidebar-border bg-sidebar px-5 py-6 text-sidebar-foreground shadow-panel',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-sidebar-accent text-primary-foreground shadow-halo">
          <Activity aria-hidden="true" />
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs uppercase tracking-[0.14em] text-sidebar-foreground/60">
            badmin
          </span>
          <span className="truncate font-display text-2xl">Control Deck</span>
        </div>
      </div>

      <div className="rounded-xl border border-sidebar-border/80 bg-sidebar-foreground/5 p-4">
        <p className="text-xs uppercase tracking-[0.12em] text-sidebar-foreground/60">
          {t('admin.workspace')}
        </p>
        <p className="mt-3 text-lg font-medium">{t('admin.foundation')}</p>
        <p className="mt-2 text-sm leading-6 text-sidebar-foreground/70">
          {roleLabel}
        </p>
      </div>

      <nav
        className="flex flex-1 flex-col gap-2"
        aria-label={t('admin.mainNavigation')}
      >
        {items.map((item) => {
          const active = isActivePath(pathname, item.to)
          const Icon = item.icon

          return (
            <Button
              key={item.to}
              asChild
              variant={active ? 'secondary' : 'ghost'}
              className={cn(
                'h-11 justify-start rounded-xl px-4 text-left text-sm',
                active &&
                  'bg-sidebar-foreground text-sidebar shadow-halo hover:bg-sidebar-foreground',
                !active &&
                  'text-sidebar-foreground/76 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground',
              )}
            >
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
              >
                <Icon aria-hidden="true" data-icon="inline-start" />
                {t(item.labelKey)}
              </Link>
            </Button>
          )
        })}
      </nav>

      <Separator className="bg-sidebar-border" />

      <div className="flex items-center gap-3">
        <Avatar className="size-11 border border-sidebar-border bg-sidebar-foreground/5">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{userName}</p>
          <p className="truncate text-xs text-sidebar-foreground/60">
            {t('admin.currentRole', { role: currentRoleLabel })}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl text-sidebar-foreground/70 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground"
          aria-label={t('admin.logout')}
          onClick={onLogout}
        >
          <LogOut aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
