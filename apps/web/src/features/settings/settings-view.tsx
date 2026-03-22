import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@repo/ui/components/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@repo/ui/components/tabs'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { PageHeading } from '@/components/page-heading'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatPermissionLabel, formatRoleReferenceName, useI18n } from '@/lib/i18n'
import { paletteOptions, themeOptions, useTheme } from '@/lib/theme'

export function SettingsView() {
  const theme = useTheme()
  const auth = useAuth()
  const { locale, t } = useI18n()
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submitPasswordChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)

    try {
      await api.changePassword({
        currentPassword,
        nextPassword,
      })
      setCurrentPassword('')
      setNextPassword('')
      await auth.refreshSession()
      toast.success(t('settings.passwordUpdated'))
    } catch (cause) {
      toast.error(cause instanceof ApiError ? cause.message : t('settings.passwordUpdateFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        eyebrow="Settings"
        title={t('settings.title')}
        description={t('settings.description')}
      />

      <Tabs defaultValue="appearance" className="gap-6">
        <TabsList variant="line">
          <TabsTrigger value="appearance">{t('settings.tabs.appearance')}</TabsTrigger>
          <TabsTrigger value="account">{t('settings.tabs.account')}</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <Card className="border-border/70 bg-card/84 shadow-panel backdrop-blur">
            <CardHeader>
              <CardTitle className="font-display text-3xl tracking-[-0.04em]">
                {t('settings.appearance.title')}
              </CardTitle>
              <CardDescription className="leading-6">
                {t('settings.appearance.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel>{t('settings.appearance.mode')}</FieldLabel>
                  <FieldContent>
                    <ToggleGroup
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
                  <FieldLabel>{t('settings.appearance.palette')}</FieldLabel>
                  <FieldContent>
                    <ToggleGroup
                      type="single"
                      value={theme.palette}
                      onValueChange={(value) =>
                        value ? theme.setPalette(value as typeof theme.palette) : null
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
                    <FieldDescription>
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <Card className="border-border/70 bg-card/84 shadow-panel backdrop-blur">
            <CardHeader>
              <CardTitle className="font-display text-3xl tracking-[-0.04em]">
                {t('settings.account.title')}
              </CardTitle>
              <CardDescription className="leading-6">
                {t('settings.account.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.5rem] border border-border/70 bg-background/70 p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {t('settings.account.account')}
                  </p>
                  <p className="mt-3 text-xl font-medium">{auth.user?.email}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{auth.user?.name}</p>
                </div>

                <div className="rounded-[1.5rem] border border-border/70 bg-background/70 p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {t('settings.account.permissions')}
                  </p>
                  <p className="mt-3 text-xl font-medium">{auth.user?.permissions.length}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {auth.user?.roles.map((role) => formatRoleReferenceName(locale, role)).join(' / ')}
                  </p>
                </div>

                <div className="rounded-[1.5rem] border border-border/70 bg-background/70 p-5 md:col-span-2">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {t('settings.account.sessionControl')}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                    {t('settings.account.sessionControlDescription')}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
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
                className="rounded-[1.5rem] border border-border/70 bg-background/70 p-5"
                onSubmit={submitPasswordChange}
              >
                <div className="mb-5">
                  <h3 className="text-lg font-semibold tracking-[-0.02em]">
                    {t('settings.password.title')}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {t('settings.password.description')}
                  </p>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="current-password">{t('settings.password.current')}</FieldLabel>
                    <FieldContent>
                      <Input
                        id="current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="next-password">{t('settings.password.next')}</FieldLabel>
                    <FieldContent>
                      <Input
                        id="next-password"
                        type="password"
                        value={nextPassword}
                        onChange={(event) => setNextPassword(event.target.value)}
                      />
                    </FieldContent>
                  </Field>
                </FieldGroup>

                <Button
                  type="submit"
                  className="mt-6 w-full"
                  disabled={submitting || currentPassword.length < 8 || nextPassword.length < 8}
                >
                  {submitting ? t('settings.password.submitting') : t('settings.password.submit')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
