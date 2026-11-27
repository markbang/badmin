import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'bun:test'
import { AuthGuard } from '@/components/auth-guard'
import { AuthProvider } from '@/lib/auth'
import { I18nProvider } from '@/lib/i18n'

describe('AuthGuard', () => {
  it('renders a visible loading screen before the session resolves', () => {
    const html = renderToString(
      <I18nProvider>
        <AuthProvider>
          <AuthGuard>secret</AuthGuard>
        </AuthProvider>
      </I18nProvider>,
    )

    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('<svg')
    expect(html).not.toContain('secret')
  })
})
