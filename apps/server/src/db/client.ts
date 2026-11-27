import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import * as schema from './schema'

function normalizePath(fileName: string) {
  return fileName.startsWith('file:') ? fileName.slice(5) : fileName
}

export function createDatabaseClient(fileName: string) {
  if (fileName === ':memory:') {
    return new Database(fileName)
  }

  const resolvedFile = resolve(normalizePath(fileName))

  mkdirSync(dirname(resolvedFile), { recursive: true })

  const client = new Database(resolvedFile, { create: true })
  client.run('PRAGMA journal_mode = WAL')

  return client
}

export function createDb(client: Database) {
  return drizzle({ client, schema })
}

export type Db = ReturnType<typeof createDb>
