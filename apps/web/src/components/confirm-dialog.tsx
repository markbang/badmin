import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { useI18n } from '@/lib/i18n'

interface ConfirmDialogProps {
  confirmLabel?: string
  description: string
  loading?: boolean
  onConfirm: () => Promise<void> | void
  onOpenChange: (open: boolean) => void
  open: boolean
  title: string
  variant?: 'default' | 'destructive'
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { t } = useI18n()

  async function confirm() {
    await props.onConfirm()
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent closeLabel={t('common.closeDialog')}>
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
          <DialogDescription>{props.description}</DialogDescription>
        </DialogHeader>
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
            type="button"
            variant={props.variant === 'destructive' ? 'destructive' : 'default'}
            disabled={props.loading}
            onClick={() => void confirm()}
          >
            {props.loading ? t('common.processing') : props.confirmLabel ?? t('common.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
