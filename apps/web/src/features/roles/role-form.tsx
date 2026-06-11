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
        <form className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field data-invalid={Boolean(fieldErrors.name)}>
              <FieldLabel htmlFor="role-name">
                {t('roles.form.name')}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="role-name"
                  ref={nameRef}
                  name="name"
                  autoComplete="off"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby="role-name-error"
                  value={name}
                  disabled={props.disabled}
                  onChange={(event) => setName(event.target.value)}
                />
                <FieldError id="role-name-error">{fieldErrors.name}</FieldError>
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.slug)}>
              <FieldLabel htmlFor="role-slug">
                {t('roles.form.slug')}
              </FieldLabel>
              <FieldContent>
                <Input
                  id="role-slug"
                  ref={slugRef}
                  name="slug"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(fieldErrors.slug)}
                  aria-describedby="role-slug-help role-slug-error"
                  value={slug}
                  disabled={
                    props.disabled || Boolean(props.selectedRole?.isSystem)
                  }
                  onChange={(event) => setSlug(event.target.value)}
                />
                <FieldDescription id="role-slug-help">
                  {t('roles.form.slugHint')}
                </FieldDescription>
                <FieldError id="role-slug-error">{fieldErrors.slug}</FieldError>
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.description)}>
              <FieldLabel htmlFor="role-description">
                {t('roles.form.descriptionLabel')}
              </FieldLabel>
              <FieldContent>
                <Textarea
                  id="role-description"
                  ref={descriptionRef}
                  name="description"
                  autoComplete="off"
                  aria-invalid={Boolean(fieldErrors.description)}
                  aria-describedby="role-description-error"
                  disabled={props.disabled}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
                <FieldError id="role-description-error">
                  {fieldErrors.description}
                </FieldError>
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.permissions)}>
              <FieldLabel id="role-permissions-label">
                {t('roles.form.permissions')}
              </FieldLabel>
              <FieldContent>
                <ToggleGroup
                  aria-describedby="role-permissions-help role-permissions-error"
                  aria-invalid={Boolean(fieldErrors.permissions)}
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
                <FieldDescription id="role-permissions-help">
                  {t('roles.form.permissionsHint')}
                </FieldDescription>
                <FieldError id="role-permissions-error">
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
