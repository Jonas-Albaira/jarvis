import { createApp } from './app'
import { env } from './config/env'
import { logger } from './utils/logger'
import { registerAllTools } from './tools'
import { prisma } from '@jarvis/database'

async function main() {
  // Verify database connection
  await prisma.$connect()
  logger.info('Database connected')

  // Register all tools
  registerAllTools()

  const app = createApp()

  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      `JARVIS API running on http://localhost:${env.PORT}`
    )
  })

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down...')
    server.close(async () => {
      await prisma.$disconnect()
      logger.info('Goodbye.')
      process.exit(0)
    })
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT', () => void shutdown('SIGINT'))
}

main().catch((err) => {
  logger.error({ err }, 'Fatal startup error')
  process.exit(1)
})
