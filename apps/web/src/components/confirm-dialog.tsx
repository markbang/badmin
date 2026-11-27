import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@repo/ui/components/alert-dialog'
import { DialogFooter, DialogHeader } from '@repo/ui/components/dialog'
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

  return (
    <AlertDialog
      open={props.open}
      onOpenChange={(open, details) => {
        // The caller closes the dialog once its action succeeds, so a failure keeps it open.
        if (details.reason === 'action') {
          details.cancel()
          return
        }

        props.onOpenChange(open)
      }}
    >
      <AlertDialogContent>
        <DialogHeader className="pr-0">
          <AlertDialogTitle>{props.title}</AlertDialogTitle>
          <AlertDialogDescription>{props.description}</AlertDialogDescription>
        </DialogHeader>
        <DialogFooter>
          <AlertDialogClose disabled={props.loading}>
            {t('common.cancel')}
          </AlertDialogClose>
          <AlertDialogClose
            value="confirm"
            variant={props.variant === 'destructive' ? 'destructive' : 'default'}
            data-agent-confirm={props.description}
            action={props.onConfirm}
          >
            {props.loading
              ? t('common.processing')
              : (props.confirmLabel ?? t('common.confirm'))}
          </AlertDialogClose>
        </DialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
