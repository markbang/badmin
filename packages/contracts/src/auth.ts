import { z } from 'zod'

export const roleSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
})

export const sessionUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  status: z.enum(['active', 'disabled']),
  roles: z.array(roleSchema),
  permissions: z.array(z.string()),
  lastLoginAt: z.iso.datetime().nullable(),
})

export const authSessionSchema = z.object({
  user: sessionUserSchema,
})

export const loginInputSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(8),
  nextPassword: z.string().min(8),
})

export type AuthSession = z.infer<typeof authSessionSchema>
export type LoginInput = z.infer<typeof loginInputSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>
export type SessionUser = z.infer<typeof sessionUserSchema>
