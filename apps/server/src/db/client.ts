import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

function normalizePath(fileName: string) {
  return fileName.startsWith('file:') ? fileName.slice(5) : fileName
}

export function createDatabaseClient(fileName: string) {
  const resolvedFile = resolve(normalizePath(fileName))

  mkdirSync(dirname(resolvedFile), { recursive: true })

  const client = new Database(resolvedFile)
  client.pragma('journal_mode = WAL')

  return client
}

export function createDb(client: Database.Database) {
  return drizzle({ client, schema })
}

export type Db = ReturnType<typeof createDb>
