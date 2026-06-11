import { useRef, useState } from 'react'
import { Navigate } from '@tanstack/react-router'
import { Activity, ArrowRight, Languages } from 'lucide-react'
import { Button } from '@repo/ui/components/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { LocaleSwitcher } from '@/components/locale-switcher'
import { GsapPresence } from '@/components/gsap-presence'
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
  const [fieldErrors, setFieldErrors] = useState({
    email: '',
    password: '',
  })
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  if (auth.user) {
    return <Navigate to="/" />
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = {
      email: email.includes('@') ? '' : t('form.error.email'),
      password:
        password.length >= 8 ? '' : t('form.error.minLength', { count: 8 }),
    }

    setFieldErrors(nextErrors)

    if (nextErrors.email || nextErrors.password) {
      if (nextErrors.email) {
        emailRef.current?.focus()
      } else {
        passwordRef.current?.focus()
      }

      return
    }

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
    <div className="ambient-grid flex min-h-screen items-center bg-background px-4 py-6">
      <GsapPresence className="mx-auto w-full max-w-md">
          <Card
            data-gsap="reveal"
            className="mx-auto flex w-full items-center justify-center border-border/70 bg-card shadow-panel"
          >
            <CardHeader className="w-full gap-3">
              <div className="mb-1 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-halo">
                    <Activity aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      TanStack Start / Hono
                    </p>
                    <h1 className="truncate font-display text-xl font-semibold">
                      badmin
                    </h1>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background px-2.5 py-1.5">
                  <Languages
                    aria-hidden="true"
                    className="text-muted-foreground"
                  />
                  <LocaleSwitcher className="h-8 min-w-24 border-0 bg-transparent px-0 shadow-none focus:ring-0 sm:min-w-28" />
                </div>
              </div>
              <CardTitle className="font-display text-2xl">
                {t('login.cardTitle')}
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                {t('login.cardDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className="w-full">
              <form className="flex flex-col gap-6" onSubmit={onSubmit}>
                <FieldGroup>
                  <Field data-invalid={Boolean(fieldErrors.email)}>
                    <FieldLabel htmlFor="email">{t('login.email')}</FieldLabel>
                    <FieldContent>
                      <Input
                        id="email"
                        ref={emailRef}
                        name="email"
                        type="email"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby="login-email-help login-email-error"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                      <FieldDescription id="login-email-help">
                        {t('login.emailHint')}
                      </FieldDescription>
                      <FieldError id="login-email-error">
                        {fieldErrors.email}
                      </FieldError>
                    </FieldContent>
                  </Field>

                  <Field data-invalid={Boolean(fieldErrors.password)}>
                    <FieldLabel htmlFor="password">
                      {t('login.password')}
                    </FieldLabel>
                    <FieldContent>
                      <Input
                        id="password"
                        ref={passwordRef}
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby="login-password-help login-password-error"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                      />
                      <FieldDescription id="login-password-help">
                        {t('login.passwordHint')}
                      </FieldDescription>
                      <FieldError id="login-password-error">
                        {fieldErrors.password}
                      </FieldError>
                    </FieldContent>
                  </Field>
                </FieldGroup>

                {error ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    {error}
                  </div>
                ) : null}

                <Button
                  type="submit"
                  size="lg"
                  className="rounded-xl"
                  disabled={submitting}
                >
                  <ArrowRight aria-hidden="true" data-icon="inline-end" />
                  {submitting ? t('login.submitting') : t('login.submit')}
                </Button>
              </form>
            </CardContent>
          </Card>
      </GsapPresence>
    </div>
  )
}
