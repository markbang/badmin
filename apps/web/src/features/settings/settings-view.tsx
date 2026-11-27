import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@repo/ui/components/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@repo/ui/components/tabs'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@repo/ui/components/segmented-control'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { PageHeading } from '@/components/page-heading'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatRoleReferenceName, useI18n } from '@/lib/i18n'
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

  const account = [
    { label: t('settings.account.email'), value: auth.user?.email },
    { label: t('settings.account.name'), value: auth.user?.name },
    {
      label: t('settings.account.roles'),
      value: auth.user?.roles
        .map((role) => formatRoleReferenceName(locale, role))
        .join(' / '),
    },
    {
      label: t('settings.account.permissions'),
      value: auth.user?.permissions.length,
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeading title={t('settings.title')} />

      <Tabs defaultValue="appearance">
        <TabsList aria-label={t('settings.title')}>
          <TabsTab value="appearance">{t('settings.tabs.appearance')}</TabsTab>
          <TabsTab value="account">{t('settings.tabs.account')}</TabsTab>
        </TabsList>

        <TabsPanel value="appearance">
          <FieldGroup className="max-w-md gap-6">
            <Field>
              <FieldLabel>{t('settings.appearance.mode')}</FieldLabel>
              <SegmentedControl
                value={theme.mode}
                onValueChange={(value) => (value ? theme.setMode(value) : null)}
              >
                {themeOptions.map((option) => (
                  <SegmentedControlItem key={option.value} value={option.value}>
                    {t(`theme.mode.${option.value}` as const)}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </Field>

            <Field>
              <FieldLabel>{t('settings.appearance.palette')}</FieldLabel>
              <SegmentedControl
                value={theme.palette}
                onValueChange={(value) =>
                  value ? theme.setPalette(value) : null
                }
              >
                {paletteOptions.map((option) => (
                  <SegmentedControlItem key={option.value} value={option.value}>
                    {t(`theme.palette.${option.value}.label` as const)}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </Field>

            <Field>
              <FieldLabel>{t('settings.appearance.language')}</FieldLabel>
              <LocaleSwitcher className="w-56" />
            </Field>
          </FieldGroup>
        </TabsPanel>

        <TabsPanel value="account">
          <div className="flex max-w-xl flex-col gap-12">
            <section className="flex flex-col gap-4">
              <dl className="divide-y divide-border border-y border-border">
                {account.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[8rem_1fr] gap-4 py-3"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="min-w-0 truncate tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Button
                variant="outline"
                className="self-start"
                onClick={() => auth.refreshSession()}
              >
                {t('settings.account.refresh')}
              </Button>
            </section>

            <section className="flex flex-col gap-4">
              <h2 className="text-sm font-medium">
                {t('settings.password.title')}
              </h2>
              <form
                noValidate
                className="flex flex-col gap-6"
                onSubmit={submitPasswordChange}
              >
                <FieldGroup>
                  <Field invalid={Boolean(passwordErrors.currentPassword)}>
                    <FieldLabel>{t('settings.password.current')}</FieldLabel>
                    <Input
                      ref={currentPasswordRef}
                      name="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onValueChange={setCurrentPassword}
                    />
                    <FieldError>{passwordErrors.currentPassword}</FieldError>
                  </Field>

                  <Field invalid={Boolean(passwordErrors.nextPassword)}>
                    <FieldLabel>{t('settings.password.next')}</FieldLabel>
                    <Input
                      ref={nextPasswordRef}
                      name="nextPassword"
                      type="password"
                      autoComplete="new-password"
                      value={nextPassword}
                      onValueChange={setNextPassword}
                    />
                    <FieldError>{passwordErrors.nextPassword}</FieldError>
                  </Field>
                </FieldGroup>

                <Button type="submit" className="self-start" disabled={submitting}>
                  {submitting
                    ? t('settings.password.submitting')
                    : t('settings.password.submit')}
                </Button>
              </form>
            </section>
          </div>
        </TabsPanel>
      </Tabs>
    </div>
  )
}
