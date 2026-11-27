import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@repo/ui/components/alert-dialog'
import { DialogFooter, DialogHeader } from '@repo/ui/components/dialog'
import { agentConfirm } from '@/lib/agent'
import { useI18n } from '@/lib/i18n'

export function AgentConfirmDialog() {
  const { t } = useI18n()

  return (
    <AlertDialog controller={agentConfirm.controller}>
      <AlertDialogContent<{ message: string }>>
        {(state) => (
          <>
            <DialogHeader className="pr-0">
              <AlertDialogTitle>{t('agent.confirm.title')}</AlertDialogTitle>
              <AlertDialogDescription>
                {state.payload?.message}
              </AlertDialogDescription>
            </DialogHeader>
            <DialogFooter>
              <AlertDialogClose>{t('agent.confirm.deny')}</AlertDialogClose>
              <AlertDialogClose value="confirm" variant="default">
                {t('agent.confirm.allow')}
              </AlertDialogClose>
            </DialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
