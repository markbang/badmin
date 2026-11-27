import { Link } from '@tanstack/react-router'
import {
  LayoutDashboard,
  LogOut,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@repo/ui/components/avatar'
import { Button } from '@repo/ui/components/button'
import { Logo } from '@repo/ui/components/logo'
import { cn } from '@repo/ui/lib/utils'
import { useI18n } from '@/lib/i18n'

export const navigation = [
  {
    icon: LayoutDashboard,
    labelKey: 'navigation.dashboard',
    permission: 'dashboard:view',
    to: '/',
  },
  {
    icon: Users,
    labelKey: 'navigation.users',
    permission: 'users:read',
    to: '/users',
  },
  {
    icon: ShieldCheck,
    labelKey: 'navigation.roles',
    permission: 'roles:read',
    to: '/roles',
  },
  {
    icon: Palette,
    labelKey: 'navigation.settings',
    permission: 'settings:write',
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
  userName,
}: {
  className?: string
  initials: string
  items: ReadonlyArray<NavigationItem>
  onNavigate?: () => void
  onLogout: () => void
  pathname: string
  userName: string
}) {
  const { t } = useI18n()

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col gap-6 bg-sidebar px-3 py-4 text-sidebar-foreground',
        className,
      )}
    >
      <Link to="/" onClick={onNavigate} className="w-fit rounded-md px-2 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <Logo className="h-5 w-auto" />
      </Link>

      <nav
        className="flex flex-1 flex-col gap-0.5"
        aria-label={t('admin.mainNavigation')}
      >
        {items.map((item) => {
          const active = isActivePath(pathname, item.to)
          const Icon = item.icon

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
              className={cn(
                'flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                active
                  ? 'bg-foreground/[0.06] font-medium text-foreground'
                  : 'text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground',
              )}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {t(item.labelKey)}
            </Link>
          )
        })}
      </nav>

      <div className="flex items-center gap-2 px-2">
        <Avatar aria-hidden="true" className="size-6">
          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
        </Avatar>
        <p className="min-w-0 flex-1 truncate text-sm">{userName}</p>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          aria-label={t('admin.logout')}
          onClick={onLogout}
        >
          <LogOut aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
