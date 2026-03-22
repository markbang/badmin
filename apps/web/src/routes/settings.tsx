import { createFileRoute } from '@tanstack/react-router'
import { AuthGuard } from '@/components/auth-guard'
import { SettingsView } from '@/features/settings/settings-view'

export const Route = createFileRoute('/settings')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AuthGuard permission="settings:write">
      <SettingsView />
    </AuthGuard>
  )
}
