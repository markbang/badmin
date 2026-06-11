import { useEffect, useRef, useState } from 'react'
import type {
  CreateUserInput,
  RoleDetail,
  UpdateUserInput,
  UserDetail,
} from '@repo/contracts'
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
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'
import { formatRoleName, useI18n } from '@/lib/i18n'

interface UserFormProps {
  disabled?: boolean
  onSubmit: (payload: CreateUserInput | UpdateUserInput) => Promise<void>
  roles: RoleDetail[]
  selectedUser: UserDetail | null
}

export function UserForm(props: UserFormProps) {
  const { locale, t } = useI18n()
  const editing = Boolean(props.selectedUser)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('ChangeMe123!')
  const [status, setStatus] = useState<'active' | 'disabled'>('active')
  const [roleIds, setRoleIds] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({
    email: '',
    name: '',
    password: '',
    roles: '',
  })
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const rolesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!props.selectedUser) {
      setName('')
      setEmail('')
      setPassword('ChangeMe123!')
      setStatus('active')
      setRoleIds(props.roles[0] ? [props.roles[0].id] : [])
      setFieldErrors({ email: '', name: '', password: '', roles: '' })
      return
    }

    setName(props.selectedUser.name)
    setEmail(props.selectedUser.email)
    setPassword('ChangeMe123!')
    setStatus(props.selectedUser.status)
    setRoleIds(props.selectedUser.roles.map((role) => role.id))
    setFieldErrors({ email: '', name: '', password: '', roles: '' })
  }, [props.roles, props.selectedUser])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = {
      email: email.includes('@') ? '' : t('form.error.email'),
      name:
        name.trim().length >= 2 ? '' : t('form.error.minLength', { count: 2 }),
      password:
        editing || password.length >= 8
          ? ''
          : t('form.error.minLength', { count: 8 }),
      roles: roleIds.length > 0 ? '' : t('form.error.roleRequired'),
    }

    setFieldErrors(nextErrors)

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.roles
    ) {
      if (nextErrors.name) {
        nameRef.current?.focus()
      } else if (nextErrors.email) {
        emailRef.current?.focus()
      } else if (nextErrors.password) {
        passwordRef.current?.focus()
      } else if (nextErrors.roles) {
        rolesRef.current?.focus()
      }

      return
    }

    setSubmitting(true)

    try {
      if (editing) {
        await props.onSubmit({ email, name, roleIds, status })
      } else {
        await props.onSubmit({ email, name, password, roleIds, status })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card
      data-gsap="reveal"
      className="border-border/70 bg-card shadow-none"
    >
      <CardHeader>
        <CardTitle className="font-display text-xl">
          {editing ? t('users.form.editTitle') : t('users.form.createTitle')}
        </CardTitle>
        <CardDescription className="leading-6">
          {t('users.form.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field data-invalid={Boolean(fieldErrors.name)}>
              <FieldLabel htmlFor="user-name">
                {t('users.form.name')}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="user-name"
                  ref={nameRef}
                  name="name"
                  autoComplete="name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby="user-name-error"
                  value={name}
                  disabled={props.disabled}
                  onChange={(event) => setName(event.target.value)}
                />
                <FieldError id="user-name-error">{fieldErrors.name}</FieldError>
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.email)}>
              <FieldLabel htmlFor="user-email">
                {t('users.form.email')}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="user-email"
                  ref={emailRef}
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby="user-email-error"
                  disabled={props.disabled}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <FieldError id="user-email-error">
                  {fieldErrors.email}
                </FieldError>
              </FieldContent>
            </Field>

            {!editing ? (
              <Field data-invalid={Boolean(fieldErrors.password)}>
                <FieldLabel htmlFor="user-password">
                  {t('users.form.initialPassword')}
                </FieldLabel>
                <FieldContent>
                  <Input
                    id="user-password"
                    ref={passwordRef}
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby="user-password-help user-password-error"
                    disabled={props.disabled}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <FieldDescription id="user-password-help">
                    {t('users.form.initialPasswordHint')}
                  </FieldDescription>
                  <FieldError id="user-password-error">
                    {fieldErrors.password}
                  </FieldError>
                </FieldContent>
              </Field>
            ) : null}

            <Field>
              <FieldLabel id="user-status-label">
                {t('users.form.status')}
              </FieldLabel>
              <FieldContent>
                <ToggleGroup
                  aria-labelledby="user-status-label"
                  type="single"
                  value={status}
                  disabled={props.disabled}
                  onValueChange={(value) =>
                    value ? setStatus(value as 'active' | 'disabled') : null
                  }
                  variant="outline"
                  spacing={2}
                >
                  {(['active', 'disabled'] as const).map((option) => (
                    <ToggleGroupItem key={option} value={option}>
                      {t(`users.status.${option}` as const)}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.roles)}>
              <FieldLabel id="user-roles-label">
                {t('users.form.roles')}
              </FieldLabel>
              <FieldContent>
                <ToggleGroup
                  aria-describedby="user-roles-help user-roles-error"
                  aria-invalid={Boolean(fieldErrors.roles)}
                  aria-labelledby="user-roles-label"
                  ref={rolesRef}
                  tabIndex={fieldErrors.roles ? -1 : undefined}
                  type="multiple"
                  value={roleIds}
                  disabled={props.disabled}
                  onValueChange={setRoleIds}
                  variant="outline"
                  className="flex w-full flex-wrap gap-2"
                >
                  {props.roles.map((role) => (
                    <ToggleGroupItem key={role.id} value={role.id}>
                      {formatRoleName(locale, role)}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription id="user-roles-help">
                  {t('users.form.rolesHint')}
                </FieldDescription>
                <FieldError id="user-roles-error">
                  {fieldErrors.roles}
                </FieldError>
              </FieldContent>
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            className="rounded-xl"
            disabled={props.disabled || submitting}
          >
            {submitting
              ? t('users.form.submitting')
              : editing
                ? t('users.form.submitUpdate')
                : t('users.form.submitCreate')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
