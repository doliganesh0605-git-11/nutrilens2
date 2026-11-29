import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { env } from '../config/env'

const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql')

export function createDatabase(dbPath: string = env.DB_PATH): DatabaseSync {
  const db = new DatabaseSync(dbPath)
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8')
  db.exec(schema)
  return db
}

export const db = createDatabase()
