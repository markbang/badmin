import { useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@repo/ui/components/drawer'
import { Logo } from '@repo/ui/components/logo'
import {
  NavigationContent,
  getVisibleNavigation,
} from '@/components/admin-navigation'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { logout, user } = useAuth()
  const { t } = useI18n()
  const location = useLocation()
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
  const navigation = {
    initials,
    items,
    pathname: location.pathname,
    userName: user.name,
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        {t('admin.skipToContent')}
      </a>

      <aside className="hidden border-r border-sidebar-border lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:shrink-0">
        <NavigationContent {...navigation} onLogout={() => void logout()} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center gap-2 border-b border-border px-3 lg:hidden">
          <Drawer
            side="left"
            preventEdgeSwipe
            open={mobileNavOpen}
            onOpenChange={setMobileNavOpen}
          >
            <DrawerTrigger
              variant="ghost"
              size="icon-sm"
              aria-label={t('admin.openNavigation')}
            >
              <Menu aria-hidden="true" />
            </DrawerTrigger>
            <DrawerContent className="max-w-64">
              <DrawerTitle className="sr-only">
                {t('admin.navigation.title')}
              </DrawerTitle>
              <NavigationContent
                {...navigation}
                onNavigate={() => setMobileNavOpen(false)}
                onLogout={() => {
                  setMobileNavOpen(false)
                  void logout()
                }}
              />
            </DrawerContent>
          </Drawer>
          <Logo className="h-4 w-auto" />
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
