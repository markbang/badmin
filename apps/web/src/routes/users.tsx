import { createFileRoute } from '@tanstack/react-router'
import { AuthGuard } from '@/components/auth-guard'
import { UserManagement } from '@/features/users/user-management'

export const Route = createFileRoute('/users')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <AuthGuard permission="users:read">
      <UserManagement />
    </AuthGuard>
  )
}
