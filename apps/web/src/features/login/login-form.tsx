import { useState } from 'react'
import { Navigate } from '@tanstack/react-router'
import { Activity, ArrowRight, Languages } from 'lucide-react'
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
import { LocaleSwitcher } from '@/components/locale-switcher'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

export function LoginForm() {
  const auth = useAuth()
  const { t } = useI18n()
  const [email, setEmail] = useState('admin@badmin.dev')
  const [password, setPassword] = useState('ChangeMe123!')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (auth.user) {
    return <Navigate to="/" />
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await auth.login({ email, password })
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : t('login.error'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="ambient-grid min-h-screen bg-background px-4 py-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="surface-mesh flex flex-col justify-between rounded-[2.4rem] border border-border/70 px-6 py-8 shadow-panel lg:px-10 lg:py-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-halo">
                <Activity />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                  TanStack Start / Hono
                </p>
                <h1 className="font-display text-4xl tracking-[-0.05em] text-foreground lg:text-6xl">
                  badmin
                </h1>
              </div>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-2 shadow-sm md:flex">
              <Languages className="text-muted-foreground" />
              <LocaleSwitcher className="h-8 min-w-28 border-0 bg-transparent px-0 shadow-none focus:ring-0" />
            </div>
          </div>

          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
              {t('login.heroBadge')}
            </p>
            <h2 className="mt-3 font-display text-5xl leading-none tracking-[-0.06em] text-foreground lg:text-7xl">
              {t('login.heroTitle')}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground">
              {t('login.heroDescription')}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              [t('login.feature.authTitle'), t('login.feature.authDescription')],
              [t('login.feature.rolesTitle'), t('login.feature.rolesDescription')],
              [t('login.feature.themeTitle'), t('login.feature.themeDescription')],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-[1.6rem] border border-border/70 bg-background/60 p-4 backdrop-blur"
              >
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <Card className="flex items-center border-border/70 bg-card/86 shadow-panel backdrop-blur">
          <CardHeader className="w-full gap-3">
            <CardTitle className="font-display text-4xl tracking-[-0.05em]">
              {t('login.cardTitle')}
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              {t('login.cardDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent className="w-full">
            <form className="flex flex-col gap-6" onSubmit={onSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email">{t('login.email')}</FieldLabel>
                  <FieldContent>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                    <FieldDescription>{t('login.emailHint')}</FieldDescription>
                  </FieldContent>
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">{t('login.password')}</FieldLabel>
                  <FieldContent>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <FieldDescription>{t('login.passwordHint')}</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldGroup>

              {error ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              ) : null}

              <Button type="submit" size="lg" className="rounded-2xl" disabled={submitting}>
                <ArrowRight data-icon="inline-end" />
                {submitting ? t('login.submitting') : t('login.submit')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
