import type { Request, Response, NextFunction } from 'express'
import { createClerkClient } from '@clerk/backend'
import { prisma } from '@jarvis/database'
import { env } from '../config/env'
import { UnauthorizedError } from '../utils/errors'
import { logger } from '../utils/logger'

const clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY })

// Augment Request to carry the authenticated user
declare global {
  namespace Express {
    interface Request {
      userId: string
      clerkId: string
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing Bearer token'))
  }

  const token = authHeader.slice(7)

  try {
    const { sub: clerkId } = await clerk.verifyToken(token)

    if (!clerkId) {
      return next(new UnauthorizedError('Invalid token'))
    }

    // Upsert user on first authenticated request
    const user = await prisma.user.upsert({
      where: { clerkId },
      create: { clerkId, email: '' }, // email populated via webhook
      update: {},
      select: { id: true },
    })

    req.clerkId = clerkId
    req.userId = user.id
    next()
  } catch (err) {
    logger.warn({ err }, 'Auth verification failed')
    next(new UnauthorizedError())
  }
}
