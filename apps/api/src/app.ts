import 'express-async-errors'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { env } from './config/env'
import { requestLogger } from './middleware/logger'
import { errorHandler } from './middleware/errorHandler'
import healthRouter from './routes/health'
import chatRouter from './routes/chat'
import memoryRouter from './routes/memory'
import webhooksRouter from './routes/webhooks'

export function createApp() {
  const app = express()

  // Security
  app.use(helmet())
  app.use(
    cors({
      origin: env.ALLOWED_ORIGINS,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  )

  // Webhook routes need raw body for signature verification
  app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhooksRouter)

  // Parse JSON for all other routes
  app.use(express.json({ limit: '10mb' }))

  // Logging
  app.use(requestLogger)

  // Rate limiting
  app.use(
    '/api/',
    rateLimit({
      windowMs: 60 * 1000,      // 1 minute
      max: 100,                  // 100 requests per minute per IP
      standardHeaders: true,
      legacyHeaders: false,
    })
  )

  // Tighter limit on the streaming chat endpoint
  app.use(
    '/api/chat',
    rateLimit({
      windowMs: 60 * 1000,
      max: 30,
      standardHeaders: true,
      legacyHeaders: false,
    })
  )

  // Routes
  app.use('/health', healthRouter)
  app.use('/api/chat', chatRouter)
  app.use('/api/memory', memoryRouter)

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ error: { message: 'Route not found', code: 'NOT_FOUND' } })
  })

  // Global error handler — must be last
  app.use(errorHandler)

  return app
}
