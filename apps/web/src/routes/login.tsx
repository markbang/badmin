import { createFileRoute } from '@tanstack/react-router'
import { LoginForm } from '@/features/login/login-form'

export const Route = createFileRoute('/login')({
  component: LoginRoute,
})

function LoginRoute() {
  return <LoginForm />
}
