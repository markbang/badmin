import {
  HeadContent,
  ScriptOnce,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { Toaster } from 'sonner'
import '@unocss/reset/tailwind.css'
import { AgentConfirmDialog } from '@/components/agent-confirm-dialog'
import { AuthProvider } from '@/lib/auth'
import { I18nProvider, LOCALE_SCRIPT } from '@/lib/i18n'
import { ThemeProvider, THEME_SCRIPT, useTheme } from '@/lib/theme'
import appCss from '@/styles/app.css?url'
import uiCss from '@repo/ui/globals.css?url'
import 'virtual:uno.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        name: 'theme-color',
        media: '(prefers-color-scheme: light)',
        content: '#f8f7f2',
      },
      {
        name: 'theme-color',
        media: '(prefers-color-scheme: dark)',
        content: '#111827',
      },
      { title: 'badmin' },
    ],
    links: [
      { rel: 'stylesheet', href: uiCss },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' },
    ],
  }),
  shellComponent: RootDocument,
})

function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          {children}
          <AppToaster />
          <AgentConfirmDialog />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}

function AppToaster() {
  const theme = useTheme()

  return <Toaster richColors theme={theme.resolvedMode} />
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ScriptOnce>{THEME_SCRIPT}</ScriptOnce>
        <ScriptOnce>{LOCALE_SCRIPT}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <AppProviders>
          {children}
        </AppProviders>
        <Scripts />
      </body>
    </html>
  )
}
