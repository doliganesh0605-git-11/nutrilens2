import express, { type Express } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { seedDatabase } from './db/seed'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'
import {
  attachUserId,
  corsMiddleware,
  generalRateLimiter,
  helmetMiddleware
} from './middleware/security'
import { createV1Router } from './routes/v1'

export function createApp(db: DatabaseSync): Express {
  seedDatabase(db)

  const app = express()
  app.disable('x-powered-by')
  app.set('etag', 'strong')

  app.use(helmetMiddleware)
  app.use(corsMiddleware)
  app.use(express.json({ limit: '10kb' }))
  app.use(generalRateLimiter)
  app.use(attachUserId)

  app.use('/api/v1', createV1Router(db))

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
