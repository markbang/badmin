import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'
import { z } from 'zod'

const SERVER_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ENV_FILE_PATH = resolve(SERVER_ROOT, '.env')

function loadServerEnvFile() {
  if (!existsSync(ENV_FILE_PATH)) {
    return
  }

  const parsedEnv = parseEnv(readFileSync(ENV_FILE_PATH, 'utf8'))

  for (const [key, value] of Object.entries(parsedEnv)) {
    if (key in process.env) {
      continue
    }

    process.env[key] = value
  }
}

loadServerEnvFile()

const envSchema = z.object({
  DB_FILE_NAME: z.string().min(1).default('./data/badmin.sqlite'),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.url().default('http://localhost:3000'),
  SESSION_DOMAIN: z.string().min(1).optional(),
  SESSION_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  SESSION_SECRET: z.string().min(32).optional(),
  SESSION_SECURE: z.enum(['true', 'false']).optional(),
  SEED_ADMIN_EMAIL: z.email().default('admin@badmin.dev'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('ChangeMe123!'),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
})

function withoutEmptyValues(source: NodeJS.ProcessEnv) {
  return Object.fromEntries(
    Object.entries(source).filter(([, value]) => value !== ''),
  )
}

export const env = envSchema.parse(withoutEmptyValues(process.env))

export function getSessionSecret() {
  if (!env.SESSION_SECRET) {
    throw new Error('缺少 SESSION_SECRET 环境变量')
  }

  return env.SESSION_SECRET
}

export function getSessionSecure() {
  if (env.SESSION_SECURE) {
    return env.SESSION_SECURE === 'true'
  }

  return env.NODE_ENV === 'production'
}
