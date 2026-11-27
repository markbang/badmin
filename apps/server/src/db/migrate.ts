import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/bun-sqlite/migrator'
import { env } from '@/config/env'
import { createDatabaseClient, createDb } from '@/db/client'

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url))

const databaseClient = createDatabaseClient(env.DB_FILE_NAME)

try {
  migrate(createDb(databaseClient), { migrationsFolder })
  console.log(`migrations applied to ${env.DB_FILE_NAME}`)
} finally {
  databaseClient.close()
}
