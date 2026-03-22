import { createFileRoute } from '@tanstack/react-router'
import { AuthGuard } from '@/components/auth-guard'
import { RoleManagement } from '@/features/roles/role-management'

export const Route = createFileRoute('/roles')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AuthGuard permission="roles:read">
      <RoleManagement />
    </AuthGuard>
  )
}
