import { useEffect, useState } from 'react'
import type { CreateRoleInput, PermissionDefinition, RoleDetail, UpdateRoleInput } from '@repo/contracts'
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
import { Textarea } from '@repo/ui/components/textarea'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'
import { formatPermissionLabel, useI18n } from '@/lib/i18n'

interface RoleFormProps {
  disabled?: boolean
  permissions: PermissionDefinition[]
  selectedRole: RoleDetail | null
  onSubmit: (payload: CreateRoleInput | UpdateRoleInput) => Promise<void>
}

export function RoleForm(props: RoleFormProps) {
  const { locale, t } = useI18n()
  const editing = Boolean(props.selectedRole)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [permissionKeys, setPermissionKeys] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!props.selectedRole) {
      setName('')
      setSlug('')
      setDescription('')
      setPermissionKeys(['dashboard:view'])
      return
    }

    setName(props.selectedRole.name)
    setSlug(props.selectedRole.slug)
    setDescription(props.selectedRole.description)
    setPermissionKeys(props.selectedRole.permissions)
  }, [props.selectedRole])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)

    try {
      await props.onSubmit({
        description,
        name,
        permissions: permissionKeys,
        slug,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="border-border/70 bg-card/84 shadow-panel backdrop-blur">
      <CardHeader>
        <CardTitle className="font-display text-3xl tracking-[-0.04em]">
          {editing ? t('roles.form.editTitle') : t('roles.form.createTitle')}
        </CardTitle>
        <CardDescription className="leading-6">
          {t('roles.form.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="role-name">{t('roles.form.name')}</FieldLabel>
              <FieldContent>
                <Input
                  id="role-name"
                  value={name}
                  disabled={props.disabled}
                  onChange={(event) => setName(event.target.value)}
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="role-slug">{t('roles.form.slug')}</FieldLabel>
              <FieldContent>
                <Input
                  id="role-slug"
                  value={slug}
                  disabled={props.disabled || Boolean(props.selectedRole?.isSystem)}
                  onChange={(event) => setSlug(event.target.value)}
                />
                <FieldDescription>{t('roles.form.slugHint')}</FieldDescription>
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="role-description">{t('roles.form.descriptionLabel')}</FieldLabel>
              <FieldContent>
                <Textarea
                  id="role-description"
                  disabled={props.disabled}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>{t('roles.form.permissions')}</FieldLabel>
              <FieldContent>
                <ToggleGroup
                  type="multiple"
                  value={permissionKeys}
                  disabled={props.disabled}
                  onValueChange={setPermissionKeys}
                  variant="outline"
                  className="flex w-full flex-wrap gap-2"
                >
                  {props.permissions.map((permission) => (
                    <ToggleGroupItem key={permission.key} value={permission.key}>
                      {formatPermissionLabel(locale, permission)}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  {t('roles.form.permissionsHint')}
                </FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            className="rounded-2xl"
            disabled={props.disabled || submitting || permissionKeys.length === 0}
          >
            {submitting
              ? t('roles.form.submitting')
              : editing
                ? t('roles.form.submitUpdate')
                : t('roles.form.submitCreate')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
