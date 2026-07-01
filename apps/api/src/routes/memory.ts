import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@jarvis/database'
import { requireAuth } from '../middleware/auth'
import { upsertMemory, searchMemory } from '../services/memory/longTerm'
import { ValidationError, NotFoundError } from '../utils/errors'

const router = Router()
router.use(requireAuth)

const upsertMemorySchema = z.object({
  type: z.enum(['preference', 'fact', 'project', 'note', 'summary', 'skill']),
  content: z.string().min(1).max(10000),
  importance: z.number().min(0).max(1).optional(),
  tags: z.array(z.string()).optional(),
  expiresAt: z.string().datetime().optional(),
})

router.post('/', async (req, res) => {
  const parsed = upsertMemorySchema.safeParse(req.body)
  if (!parsed.success) throw new ValidationError(parsed.error.message)

  const id = await upsertMemory(req.userId, parsed.data)
  res.status(201).json({ id })
})

router.get('/search', async (req, res) => {
  const query = String(req.query.q ?? '')
  if (!query) throw new ValidationError('Query parameter "q" is required')

  const results = await searchMemory({
    userId: req.userId,
    query,
    limit: Number(req.query.limit ?? 10),
  })

  res.json({ results })
})

router.get('/', async (req, res) => {
  const memories = await prisma.memoryItem.findMany({
    where: {
      userId: req.userId,
      ...(req.query.type ? { type: String(req.query.type) as never } : {}),
    },
    orderBy: { importance: 'desc' },
    take: 50,
    select: {
      id: true,
      type: true,
      content: true,
      importance: true,
      tags: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  res.json({ memories })
})

router.delete('/:id', async (req, res) => {
  const memory = await prisma.memoryItem.findFirst({
    where: { id: req.params.id, userId: req.userId },
  })

  if (!memory) throw new NotFoundError('Memory')

  await prisma.memoryItem.delete({ where: { id: req.params.id } })
  res.status(204).send()
})

export default router
