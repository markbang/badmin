import { useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { Languages, Menu, Palette } from 'lucide-react'
import { Avatar, AvatarFallback } from '@repo/ui/components/avatar'
import { Badge } from '@repo/ui/components/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@repo/ui/components/breadcrumb'
import { Button } from '@repo/ui/components/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@repo/ui/components/sheet'
import {
  NavigationContent,
  getActiveNavigationItem,
  getNavigationSummary,
  getVisibleNavigation,
} from '@/components/admin-navigation'
import { GsapPresence } from '@/components/gsap-presence'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { useAuth } from '@/lib/auth'
import { formatRoleReferenceName, useI18n } from '@/lib/i18n'
import { paletteOptions, useTheme } from '@/lib/theme'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { logout, user } = useAuth()
  const { locale, t } = useI18n()
  const location = useLocation()
  const theme = useTheme()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  if (!user) {
    return null
  }

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const items = getVisibleNavigation(user.permissions)
  const roleLabel =
    user.roles
      .map((role) => formatRoleReferenceName(locale, role))
      .join(' / ') || t('admin.unassignedRole')
  const themeLabel =
    paletteOptions.find((option) => option.value === theme.palette)?.value ??
    'default'
  const currentPage = getActiveNavigationItem(location.pathname, items)
  const currentSummary = t(getNavigationSummary(location.pathname))

  return (
    <div className="ambient-grid admin-shell min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        {t('admin.skipToContent')}
      </a>

      <div className="flex min-h-screen w-full">
        <aside className="nav-rail hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[320px] lg:shrink-0 lg:pr-5 xl:w-[340px]">
          <NavigationContent
            className="rounded-none border-y-0 border-l-0 shadow-none"
            initials={initials}
            items={items}
            onLogout={() => void logout()}
            pathname={location.pathname}
            roleLabel={roleLabel}
            userName={user.name}
            userRoles={user.roles}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border/60 bg-background/78 backdrop-blur-xl">
            <div className="flex min-h-18 items-center gap-3 px-4 py-3 lg:px-8">
              <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-xl lg:hidden"
                    aria-label={t('admin.openNavigation')}
                  >
                    <Menu aria-hidden="true" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  closeLabel={t('common.closePanel')}
                  side="left"
                  className="w-[88vw] max-w-[340px] p-4 lg:hidden"
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>{t('admin.navigation.title')}</SheetTitle>
                    <SheetDescription>
                      {t('admin.navigation.description')}
                    </SheetDescription>
                  </SheetHeader>
                  <NavigationContent
                    initials={initials}
                    items={items}
                    onNavigate={() => setMobileNavOpen(false)}
                    onLogout={() => {
                      setMobileNavOpen(false)
                      void logout()
                    }}
                    pathname={location.pathname}
                    roleLabel={roleLabel}
                    userName={user.name}
                    userRoles={user.roles}
                  />
                </SheetContent>
              </Sheet>

              <div className="min-w-0 flex-1">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink asChild>
                        <Link to="/">{t('admin.console')}</Link>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    {currentPage && currentPage.to !== '/' ? (
                      <>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <BreadcrumbPage>
                            {t(currentPage.labelKey)}
                          </BreadcrumbPage>
                        </BreadcrumbItem>
                      </>
                    ) : null}
                  </BreadcrumbList>
                </Breadcrumb>
                <p className="mt-2 truncate text-sm text-muted-foreground">
                  {currentSummary}
                </p>
              </div>

              <div className="hidden items-center gap-3 md:flex">
                <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3 py-2 shadow-sm">
                  <Languages aria-hidden="true" className="text-muted-foreground" />
                  <LocaleSwitcher className="h-8 min-w-28 border-0 bg-transparent px-0 shadow-none focus:ring-0" />
                </div>
                <Badge variant="outline" className="rounded-full px-3 py-1">
                  <Palette aria-hidden="true" data-icon="inline-start" />
                  {t(`theme.palette.${themeLabel}.label`)} /{' '}
                  {t(`theme.mode.${theme.resolvedMode}`)}
                </Badge>
                <div className="flex items-center gap-3 rounded-full border border-border/70 bg-card/80 px-3 py-2 shadow-sm">
                  <Avatar className="size-9">
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main
            id="main-content"
            tabIndex={-1}
            className="min-w-0 flex-1 px-4 py-4 outline-none lg:px-8 lg:py-6"
          >
            <GsapPresence className="content-stage min-h-[calc(100vh-7.5rem)] rounded-xl border border-border/70 bg-background/70 p-4 xl:p-6">
              {children}
            </GsapPresence>
          </main>
        </div>
      </div>
    </div>
  )
}
