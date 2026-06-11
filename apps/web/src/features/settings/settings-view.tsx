import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@repo/ui/components/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui/components/tabs'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { PageHeading } from '@/components/page-heading'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import {
  formatPermissionLabel,
  formatRoleReferenceName,
  useI18n,
} from '@/lib/i18n'
import { paletteOptions, themeOptions, useTheme } from '@/lib/theme'

export function SettingsView() {
  const theme = useTheme()
  const auth = useAuth()
  const { locale, t } = useI18n()
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: '',
    nextPassword: '',
  })
  const currentPasswordRef = useRef<HTMLInputElement>(null)
  const nextPasswordRef = useRef<HTMLInputElement>(null)

  async function submitPasswordChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = {
      currentPassword:
        currentPassword.length >= 8
          ? ''
          : t('form.error.minLength', { count: 8 }),
      nextPassword:
        nextPassword.length >= 8 ? '' : t('form.error.minLength', { count: 8 }),
    }

    setPasswordErrors(nextErrors)

    if (nextErrors.currentPassword || nextErrors.nextPassword) {
      if (nextErrors.currentPassword) {
        currentPasswordRef.current?.focus()
      } else {
        nextPasswordRef.current?.focus()
      }

      return
    }

    setSubmitting(true)

    try {
      await api.changePassword({
        currentPassword,
        nextPassword,
      })
      setCurrentPassword('')
      setNextPassword('')
      setPasswordErrors({ currentPassword: '', nextPassword: '' })
      await auth.refreshSession()
      toast.success(t('settings.passwordUpdated'))
    } catch (cause) {
      toast.error(
        cause instanceof ApiError
          ? cause.message
          : t('settings.passwordUpdateFailed'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title={t('settings.title')}
        description={t('settings.description')}
      />

      <Tabs data-gsap="reveal" defaultValue="appearance" className="gap-6">
        <TabsList variant="line">
          <TabsTrigger value="appearance">
            {t('settings.tabs.appearance')}
          </TabsTrigger>
          <TabsTrigger value="account">
            {t('settings.tabs.account')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <section className="grid gap-6">
            <div>
              <h2 className="font-display text-xl font-medium">
                {t('settings.appearance.title')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {t('settings.appearance.description')}
              </p>
            </div>

            <FieldGroup>
              <Field>
                <FieldLabel id="settings-mode-label">
                  {t('settings.appearance.mode')}
                </FieldLabel>
                <FieldContent>
                  <ToggleGroup
                    aria-labelledby="settings-mode-label"
                    type="single"
                    value={theme.mode}
                    onValueChange={(value) =>
                      value ? theme.setMode(value as typeof theme.mode) : null
                    }
                    variant="outline"
                    spacing={2}
                  >
                    {themeOptions.map((option) => (
                      <ToggleGroupItem key={option.value} value={option.value}>
                        {t(`theme.mode.${option.value}` as const)}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel id="settings-palette-label">
                  {t('settings.appearance.palette')}
                </FieldLabel>
                <FieldContent>
                  <ToggleGroup
                    aria-describedby="settings-palette-help"
                    aria-labelledby="settings-palette-label"
                    type="single"
                    value={theme.palette}
                    onValueChange={(value) =>
                      value
                        ? theme.setPalette(value as typeof theme.palette)
                        : null
                    }
                    variant="outline"
                    className="flex w-full flex-wrap gap-2"
                  >
                    {paletteOptions.map((option) => (
                      <ToggleGroupItem key={option.value} value={option.value}>
                        {t(`theme.palette.${option.value}.label` as const)}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <FieldDescription id="settings-palette-help">
                    {t(`theme.palette.${theme.palette}.hint` as const)}
                  </FieldDescription>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel>{t('settings.appearance.language')}</FieldLabel>
                <FieldContent>
                  <LocaleSwitcher className="w-full md:w-56" />
                </FieldContent>
              </Field>
            </FieldGroup>
          </section>
        </TabsContent>

        <TabsContent value="account">
          <section className="grid gap-6">
            <div>
              <h2 className="font-display text-xl font-medium">
                {t('settings.account.title')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {t('settings.account.description')}
              </p>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="settings-summary-card min-w-0 rounded-xl border border-border/70 bg-background p-5">
                  <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {t('settings.account.account')}
                  </p>
                  <p className="mt-3 min-w-0 truncate text-lg font-medium">
                    {auth.user?.email}
                  </p>
                  <p className="mt-2 min-w-0 truncate text-sm text-muted-foreground">
                    {auth.user?.name}
                  </p>
                </div>

                <div className="settings-summary-card min-w-0 rounded-xl border border-border/70 bg-background p-5">
                  <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {t('settings.account.permissions')}
                  </p>
                  <p className="mt-3 text-lg font-medium tabular-nums">
                    {auth.user?.permissions.length}
                  </p>
                  <p className="mt-2 min-w-0 truncate text-sm text-muted-foreground">
                    {auth.user?.roles
                      .map((role) => formatRoleReferenceName(locale, role))
                      .join(' / ')}
                  </p>
                </div>

                <div className="settings-summary-card min-w-0 rounded-xl border border-border/70 bg-background p-5 md:col-span-2">
                  <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {t('settings.account.sessionControl')}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                    {t('settings.account.sessionControlDescription')}
                  </p>
                  <p className="mt-2 min-w-0 break-words text-sm text-muted-foreground">
                    {auth.user?.permissions
                      .slice(0, 3)
                      .map((permissionKey) =>
                        formatPermissionLabel(locale, {
                          group: permissionKey.split(':')[0] ?? '',
                          key: permissionKey,
                          label: permissionKey,
                        }),
                      )
                      .join(' / ')}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-4"
                    onClick={() => void auth.refreshSession()}
                  >
                    {t('settings.account.refresh')}
                  </Button>
                </div>
              </div>

              <form
                className="settings-summary-card rounded-xl border border-border/70 bg-background p-5"
                onSubmit={submitPasswordChange}
              >
                <div className="mb-5">
                  <h3 className="text-lg font-semibold">
                    {t('settings.password.title')}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {t('settings.password.description')}
                  </p>
                </div>

                <FieldGroup>
                  <Field data-invalid={Boolean(passwordErrors.currentPassword)}>
                    <FieldLabel htmlFor="current-password">
                      {t('settings.password.current')}
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id="current-password"
                        ref={currentPasswordRef}
                        name="currentPassword"
                        type="password"
                        autoComplete="current-password"
                        aria-invalid={Boolean(passwordErrors.currentPassword)}
                        aria-describedby="current-password-error"
                        value={currentPassword}
                        onChange={(event) =>
                          setCurrentPassword(event.target.value)
                        }
                      />
                      <FieldError id="current-password-error">
                        {passwordErrors.currentPassword}
                      </FieldError>
                    </FieldContent>
                  </Field>

                  <Field data-invalid={Boolean(passwordErrors.nextPassword)}>
                    <FieldLabel htmlFor="next-password">
                      {t('settings.password.next')}
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id="next-password"
                        ref={nextPasswordRef}
                        name="nextPassword"
                        type="password"
                        autoComplete="new-password"
                        aria-invalid={Boolean(passwordErrors.nextPassword)}
                        aria-describedby="next-password-error"
                        value={nextPassword}
                        onChange={(event) =>
                          setNextPassword(event.target.value)
                        }
                      />
                      <FieldError id="next-password-error">
                        {passwordErrors.nextPassword}
                      </FieldError>
                    </FieldContent>
                  </Field>
                </FieldGroup>

                <Button
                  type="submit"
                  className="mt-6 w-full"
                  disabled={submitting}
                >
                  {submitting
                    ? t('settings.password.submitting')
                    : t('settings.password.submit')}
                </Button>
              </form>
            </div>
          </section>
        </TabsContent>
      </Tabs>
    </div>
  )
}
