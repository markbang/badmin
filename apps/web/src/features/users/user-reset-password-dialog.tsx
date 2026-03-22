import { useEffect, useState } from 'react'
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
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@repo/ui/components/field'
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

  useEffect(() => {
    if (!props.open) {
      setNextPassword(DEFAULT_PASSWORD)
      setRevokeSessions(true)
    }
  }, [props.open])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await props.onSubmit({
      nextPassword,
      revokeSessions,
    })
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('users.resetDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('users.resetDialog.description', {
              name: props.user?.name ?? t('common.currentUser'),
            })}
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-6" onSubmit={submit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="reset-password">{t('users.resetDialog.newPassword')}</FieldLabel>
              <FieldContent>
                <Input
                  id="reset-password"
                  type="password"
                  value={nextPassword}
                  onChange={(event) => setNextPassword(event.target.value)}
                />
                <FieldDescription>{t('users.resetDialog.newPasswordHint')}</FieldDescription>
              </FieldContent>
            </Field>

            <Field orientation="horizontal">
              <Checkbox
                checked={revokeSessions}
                onCheckedChange={(checked) => setRevokeSessions(checked === true)}
              />
              <FieldContent>
                <FieldLabel>{t('users.resetDialog.revoke')}</FieldLabel>
                <FieldDescription>{t('users.resetDialog.revokeHint')}</FieldDescription>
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
            <Button type="submit" disabled={props.loading || nextPassword.length < 8}>
              {props.loading ? t('users.resetDialog.submitting') : t('users.resetDialog.confirm')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
