import { useRef, useState } from 'react'
import { Navigate } from '@tanstack/react-router'
import { Button } from '@repo/ui/components/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Logo } from '@repo/ui/components/logo'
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
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <LocaleSwitcher className="absolute top-4 right-4 border-transparent" />
      <div className="flex w-full max-w-xs flex-col gap-8">
        <h1 className="flex flex-col items-center gap-6 text-center">
          <Logo className="h-7 w-auto" />
          <span className="text-lg font-semibold tracking-tight">
            {t('login.cardTitle')}
          </span>
        </h1>
        <form noValidate className="flex flex-col gap-6" onSubmit={onSubmit}>
          <FieldGroup>
            <Field invalid={Boolean(fieldErrors.email)}>
              <FieldLabel>{t('login.email')}</FieldLabel>
              <Input
                ref={emailRef}
                name="email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onValueChange={setEmail}
              />
              <FieldError>{fieldErrors.email}</FieldError>
            </Field>

            <Field invalid={Boolean(fieldErrors.password)}>
              <FieldLabel>{t('login.password')}</FieldLabel>
              <Input
                ref={passwordRef}
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onValueChange={setPassword}
              />
              <FieldError>{fieldErrors.password}</FieldError>
            </Field>
          </FieldGroup>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? t('login.submitting') : t('login.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}
