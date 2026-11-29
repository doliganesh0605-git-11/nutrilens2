import { createApp } from './app'
import { env } from './config/env'
import { db } from './db/connection'

const app = createApp(db)

const server = app.listen(env.PORT, env.HOST, () => {
  console.log(`NutriLens API v1 listening on http://${env.HOST}:${env.PORT}/api/v1`)
})

function shutdown(signal: string): void {
  console.log(`Received ${signal}. Closing HTTP server and database...`)
  server.close(() => {
    try {
      db.close()
    } catch {
      // ignore close errors during shutdown
    }
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 5000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('unhandledRejection', reason => {
  console.error('Unhandled Rejection:', reason)
})
process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err)
  shutdown('uncaughtException')
})
