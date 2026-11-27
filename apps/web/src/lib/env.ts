import { z } from 'zod'

export const envSchema = z.object({
  VITE_API_BASE_URL: z.union([
    z.url(),
    z.string().regex(/^\/(?!\/)/, 'Use an absolute URL or a path like /api'),
  ]),
})

export const clientEnv = envSchema.parse(import.meta.env)
