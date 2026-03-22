import { useEffect, useState } from 'react'
import type { CreateUserInput, RoleDetail, UpdateUserInput, UserDetail } from '@repo/contracts'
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

  useEffect(() => {
    if (!props.selectedUser) {
      setName('')
      setEmail('')
      setPassword('ChangeMe123!')
      setStatus('active')
      setRoleIds(props.roles[0] ? [props.roles[0].id] : [])
      return
    }

    setName(props.selectedUser.name)
    setEmail(props.selectedUser.email)
    setPassword('ChangeMe123!')
    setStatus(props.selectedUser.status)
    setRoleIds(props.selectedUser.roles.map((role) => role.id))
  }, [props.roles, props.selectedUser])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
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
    <Card className="border-border/70 bg-card/84 shadow-panel backdrop-blur">
      <CardHeader>
        <CardTitle className="font-display text-3xl tracking-[-0.04em]">
          {editing ? t('users.form.editTitle') : t('users.form.createTitle')}
        </CardTitle>
        <CardDescription className="leading-6">
          {t('users.form.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="user-name">{t('users.form.name')}</FieldLabel>
              <FieldContent>
                <Input
                  id="user-name"
                  value={name}
                  disabled={props.disabled}
                  onChange={(event) => setName(event.target.value)}
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="user-email">{t('users.form.email')}</FieldLabel>
              <FieldContent>
                <Input
                  id="user-email"
                  type="email"
                  disabled={props.disabled}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </FieldContent>
            </Field>

            {!editing ? (
              <Field>
                <FieldLabel htmlFor="user-password">{t('users.form.initialPassword')}</FieldLabel>
                <FieldContent>
                  <Input
                    id="user-password"
                    type="password"
                    disabled={props.disabled}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <FieldDescription>{t('users.form.initialPasswordHint')}</FieldDescription>
                </FieldContent>
              </Field>
            ) : null}

            <Field>
              <FieldLabel>{t('users.form.status')}</FieldLabel>
              <FieldContent>
                <ToggleGroup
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

            <Field>
              <FieldLabel>{t('users.form.roles')}</FieldLabel>
              <FieldContent>
                <ToggleGroup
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
                <FieldDescription>{t('users.form.rolesHint')}</FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            className="rounded-2xl"
            disabled={props.disabled || submitting || roleIds.length === 0}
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
