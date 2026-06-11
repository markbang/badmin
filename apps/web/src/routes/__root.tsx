import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { Toaster } from 'sonner'
import '@unocss/reset/tailwind.css'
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
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LOCALE_SCRIPT }} />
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
