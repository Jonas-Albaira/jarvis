import { Router } from 'express'
import { prisma } from '@jarvis/database'

const router = Router()

router.get('/', async (_req, res) => {
  const dbOk = await prisma.$queryRaw`SELECT 1`
    .then(() => true)
    .catch(() => false)

  const status = dbOk ? 'ok' : 'degraded'

  res.status(dbOk ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    services: { database: dbOk ? 'ok' : 'error' },
  })
})

export default router
