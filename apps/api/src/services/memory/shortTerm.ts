import { prisma } from '@jarvis/database'
import type { Message } from '@jarvis/shared'

// Retrieve the last N messages for a conversation, formatted for OpenAI
export async function getConversationHistory(
  conversationId: string,
  limit = 20
): Promise<{ role: 'user' | 'assistant' | 'system'; content: string }[]> {
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    take: -limit, // last N messages
    select: {
      role: true,
      content: true,
    },
  })

  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))
}

// Retrieve or create a conversation, returning its ID
export async function ensureConversation(
  userId: string,
  conversationId?: string
): Promise<string> {
  if (conversationId) {
    const exists = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      select: { id: true },
    })
    if (exists) return exists.id
  }

  const conversation = await prisma.conversation.create({
    data: { userId },
    select: { id: true },
  })

  return conversation.id
}

// Persist a message and update conversation metadata
export async function persistMessage(params: {
  conversationId: string
  role: Message['role']
  content: string
  tokens?: number
  model?: string
}): Promise<string> {
  const [message] = await Promise.all([
    prisma.message.create({
      data: {
        conversationId: params.conversationId,
        role: params.role,
        content: params.content,
        tokens: params.tokens,
        model: params.model,
        status: 'complete',
      },
      select: { id: true },
    }),
    prisma.conversation.update({
      where: { id: params.conversationId },
      data: {
        lastMessageAt: new Date(),
        messageCount: { increment: 1 },
        totalTokens: { increment: params.tokens ?? 0 },
      },
    }),
  ])

  return message.id
}

// Auto-title a conversation based on first user message
export async function autoTitleConversation(
  conversationId: string,
  firstMessage: string
): Promise<void> {
  const title = firstMessage.slice(0, 80).replace(/\n/g, ' ').trim()

  await prisma.conversation.updateMany({
    where: { id: conversationId, title: 'New Conversation' },
    data: { title },
  })
}
