import { createFileRoute } from '@tanstack/react-router'
import { AuthGuard } from '@/components/auth-guard'
import { DashboardView } from '@/features/dashboard/dashboard-view'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AuthGuard permission="dashboard:view">
      <DashboardView />
    </AuthGuard>
  )
}
