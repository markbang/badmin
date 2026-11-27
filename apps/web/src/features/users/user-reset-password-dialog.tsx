import { useEffect, useRef, useState } from 'react'
import type { ResetUserPasswordInput, UserDetail } from '@repo/contracts'
import { Button } from '@repo/ui/components/button'
import { Checkbox } from '@repo/ui/components/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { useI18n } from '@/lib/i18n'

interface UserResetPasswordDialogProps {
  loading?: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: ResetUserPasswordInput) => Promise<void>
  open: boolean
  user: UserDetail | null
}

const DEFAULT_PASSWORD = 'ChangeMe123!'

export function UserResetPasswordDialog(props: UserResetPasswordDialogProps) {
  const { t } = useI18n()
  const [nextPassword, setNextPassword] = useState(DEFAULT_PASSWORD)
  const [revokeSessions, setRevokeSessions] = useState(true)
  const [passwordError, setPasswordError] = useState('')
  const passwordRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!props.open) {
      setNextPassword(DEFAULT_PASSWORD)
      setRevokeSessions(true)
      setPasswordError('')
    }
  }, [props.open])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (nextPassword.length < 8) {
      setPasswordError(t('form.error.minLength', { count: 8 }))
      passwordRef.current?.focus()
      return
    }

    setPasswordError('')
    await props.onSubmit({
      nextPassword,
      revokeSessions,
    })
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent closeLabel={t('common.closeDialog')}>
        <DialogHeader>
          <DialogTitle>{t('users.resetDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('users.resetDialog.description', {
              name: props.user?.name ?? t('common.currentUser'),
            })}
          </DialogDescription>
        </DialogHeader>

        <form noValidate className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field invalid={Boolean(passwordError)}>
              <FieldLabel>
                {t('users.resetDialog.newPassword')}
              </FieldLabel>
              <FieldContent>
                <Input
                  ref={passwordRef}
                  name="nextPassword"
                  type="password"
                  autoComplete="new-password"
                  value={nextPassword}
                  onValueChange={setNextPassword}
                />
                <FieldDescription>
                  {t('users.resetDialog.newPasswordHint')}
                </FieldDescription>
                <FieldError>
                  {passwordError}
                </FieldError>
              </FieldContent>
            </Field>

            <Field orientation="horizontal">
              <Checkbox
                id="reset-revoke-sessions"
                aria-label={t('users.resetDialog.revokeAria')}
                checked={revokeSessions}
                onCheckedChange={(checked) =>
                  setRevokeSessions(checked === true)
                }
              />
              <FieldContent>
                <FieldLabel htmlFor="reset-revoke-sessions">
                  {t('users.resetDialog.revoke')}
                </FieldLabel>
                <FieldDescription>
                  {t('users.resetDialog.revokeHint')}
                </FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={props.loading}
              onClick={() => props.onOpenChange(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={props.loading}
            >
              {props.loading
                ? t('users.resetDialog.submitting')
                : t('users.resetDialog.confirm')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
