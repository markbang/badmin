import { z } from 'zod'

const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
})

export const clientEnv = envSchema.parse(import.meta.env)
