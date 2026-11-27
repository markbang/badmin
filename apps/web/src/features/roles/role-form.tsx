import { useEffect, useRef, useState } from 'react'
import type {
  CreateRoleInput,
  PermissionDefinition,
  RoleDetail,
  UpdateRoleInput,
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
  const [fieldErrors, setFieldErrors] = useState({
    description: '',
    name: '',
    permissions: '',
    slug: '',
  })
  const nameRef = useRef<HTMLInputElement>(null)
  const slugRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const permissionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!props.selectedRole) {
      setName('')
      setSlug('')
      setDescription('')
      setPermissionKeys(['dashboard:view'])
      setFieldErrors({ description: '', name: '', permissions: '', slug: '' })
      return
    }

    setName(props.selectedRole.name)
    setSlug(props.selectedRole.slug)
    setDescription(props.selectedRole.description)
    setPermissionKeys(props.selectedRole.permissions)
    setFieldErrors({ description: '', name: '', permissions: '', slug: '' })
  }, [props.selectedRole])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const slugValid = /^[a-z0-9-]+$/.test(slug)
    const nextErrors = {
      description:
        description.trim().length >= 2
          ? ''
          : t('form.error.minLength', { count: 2 }),
      name:
        name.trim().length >= 2 ? '' : t('form.error.minLength', { count: 2 }),
      permissions:
        permissionKeys.length > 0 ? '' : t('form.error.permissionRequired'),
      slug:
        slug.trim().length >= 2 && slugValid ? '' : t('roles.form.slugHint'),
    }

    setFieldErrors(nextErrors)

    if (
      nextErrors.name ||
      nextErrors.slug ||
      nextErrors.description ||
      nextErrors.permissions
    ) {
      if (nextErrors.name) {
        nameRef.current?.focus()
      } else if (nextErrors.slug) {
        slugRef.current?.focus()
      } else if (nextErrors.description) {
        descriptionRef.current?.focus()
      } else if (nextErrors.permissions) {
        permissionsRef.current?.focus()
      }

      return
    }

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
    <Card
      data-gsap="reveal"
      className="border-border/70 bg-card shadow-none"
    >
      <CardHeader>
        <CardTitle className="font-display text-xl">
          {editing ? t('roles.form.editTitle') : t('roles.form.createTitle')}
        </CardTitle>
        <CardDescription className="leading-6">
          {t('roles.form.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field invalid={Boolean(fieldErrors.name)}>
              <FieldLabel>
                {t('roles.form.name')}
              </FieldLabel>
              <FieldContent>
                <Input
                  ref={nameRef}
                  name="name"
                  autoComplete="off"
                  value={name}
                  disabled={props.disabled}
                  onValueChange={setName}
                />
                <FieldError>{fieldErrors.name}</FieldError>
              </FieldContent>
            </Field>

            <Field invalid={Boolean(fieldErrors.slug)}>
              <FieldLabel>
                {t('roles.form.slug')}
              </FieldLabel>
              <FieldContent>
                <Input
                  ref={slugRef}
                  name="slug"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={slug}
                  disabled={
                    props.disabled || Boolean(props.selectedRole?.isSystem)
                  }
                  onValueChange={setSlug}
                />
                <FieldDescription>
                  {t('roles.form.slugHint')}
                </FieldDescription>
                <FieldError>{fieldErrors.slug}</FieldError>
              </FieldContent>
            </Field>

            <Field invalid={Boolean(fieldErrors.description)}>
              <FieldLabel>
                {t('roles.form.descriptionLabel')}
              </FieldLabel>
              <FieldContent>
                <Textarea
                  ref={descriptionRef}
                  name="description"
                  autoComplete="off"
                  disabled={props.disabled}
                  value={description}
                  onValueChange={setDescription}
                />
                <FieldError>
                  {fieldErrors.description}
                </FieldError>
              </FieldContent>
            </Field>

            <Field invalid={Boolean(fieldErrors.permissions)}>
              <FieldLabel id="role-permissions-label">
                {t('roles.form.permissions')}
              </FieldLabel>
              <FieldContent>
                <ToggleGroup
                  aria-labelledby="role-permissions-label"
                  ref={permissionsRef}
                  tabIndex={fieldErrors.permissions ? -1 : undefined}
                  type="multiple"
                  value={permissionKeys}
                  disabled={props.disabled}
                  onValueChange={setPermissionKeys}
                  variant="outline"
                  className="flex w-full flex-wrap gap-2"
                >
                  {props.permissions.map((permission) => (
                    <ToggleGroupItem
                      key={permission.key}
                      value={permission.key}
                    >
                      {formatPermissionLabel(locale, permission)}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  {t('roles.form.permissionsHint')}
                </FieldDescription>
                <FieldError>
                  {fieldErrors.permissions}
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
