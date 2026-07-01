import { Router } from 'express'
import { Webhook } from 'svix'
import { prisma } from '@jarvis/database'
import { logger } from '../utils/logger'

const router = Router()

// Clerk webhook — syncs user data to our database
// Must use raw body for signature verification
router.post('/clerk', async (req, res) => {
  const secret = process.env.CLERK_WEBHOOK_SECRET
  if (!secret) {
    logger.warn('CLERK_WEBHOOK_SECRET not set, skipping webhook verification')
    return res.status(200).send()
  }

  const wh = new Webhook(secret)
  let event: { type: string; data: Record<string, unknown> }

  try {
    event = wh.verify(req.body as string, {
      'svix-id': String(req.headers['svix-id']),
      'svix-timestamp': String(req.headers['svix-timestamp']),
      'svix-signature': String(req.headers['svix-signature']),
    }) as typeof event
  } catch (err) {
    logger.warn({ err }, 'Clerk webhook verification failed')
    return res.status(400).json({ error: 'Invalid webhook signature' })
  }

  const { type, data } = event

  if (type === 'user.created' || type === 'user.updated') {
    const d = data as {
      id: string
      email_addresses: Array<{ email_address: string; id: string }>
      first_name?: string
      last_name?: string
      image_url?: string
    }

    const primaryEmail = d.email_addresses[0]?.email_address ?? ''
    const name = [d.first_name, d.last_name].filter(Boolean).join(' ') || null

    await prisma.user.upsert({
      where: { clerkId: d.id },
      create: { clerkId: d.id, email: primaryEmail, name, avatarUrl: d.image_url },
      update: { email: primaryEmail, name, avatarUrl: d.image_url },
    })

    logger.info({ clerkId: d.id, type }, 'User synced from Clerk')
  }

  if (type === 'user.deleted') {
    const d = data as { id: string }
    await prisma.user.deleteMany({ where: { clerkId: d.id } })
    logger.info({ clerkId: d.id }, 'User deleted')
  }

  res.status(200).json({ received: true })
})

export default router
