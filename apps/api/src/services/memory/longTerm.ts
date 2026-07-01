import { prisma } from '@jarvis/database'
import type { MemoryUpsertRequest, MemorySearchResult } from '@jarvis/shared'
import { createEmbedding } from '../ai/embeddings'
import { logger } from '../../utils/logger'

export async function upsertMemory(
  userId: string,
  request: MemoryUpsertRequest
): Promise<string> {
  let embedding: number[] | undefined

  try {
    embedding = await createEmbedding(request.content)
  } catch (err) {
    logger.warn({ err }, 'Failed to generate embedding, storing without it')
  }

  const memory = await prisma.memoryItem.create({
    data: {
      userId,
      type: request.type,
      content: request.content,
      importance: request.importance ?? 0.5,
      tags: request.tags ?? [],
      sourceConversationId: request.sourceConversationId,
      expiresAt: request.expiresAt ? new Date(request.expiresAt) : undefined,
      // Store embedding as raw SQL since pgvector uses a custom type
      ...(embedding
        ? { embedding: JSON.stringify(embedding) as unknown as undefined }
        : {}),
    },
    select: { id: true },
  })

  return memory.id
}

// Semantic search using pgvector cosine similarity
export async function searchMemory(params: {
  userId: string
  query: string
  limit?: number
  minSimilarity?: number
}): Promise<MemorySearchResult[]> {
  const { userId, query, limit = 5, minSimilarity = 0.7 } = params

  let embedding: number[]
  try {
    embedding = await createEmbedding(query)
  } catch {
    // Fallback to keyword search if embedding fails
    return fallbackKeywordSearch(userId, query, limit)
  }

  // pgvector cosine similarity search using raw query
  const results = await prisma.$queryRaw<
    Array<{ id: string; content: string; type: string; importance: number; tags: string[]; created_at: Date; similarity: number }>
  >`
    SELECT
      id, content, type, importance, tags, created_at,
      1 - (embedding <=> ${JSON.stringify(embedding)}::vector) AS similarity
    FROM memory_items
    WHERE
      user_id = ${userId}
      AND (expires_at IS NULL OR expires_at > NOW())
      AND 1 - (embedding <=> ${JSON.stringify(embedding)}::vector) >= ${minSimilarity}
    ORDER BY embedding <=> ${JSON.stringify(embedding)}::vector
    LIMIT ${limit}
  `

  return results.map((r) => ({
    similarity: r.similarity,
    item: {
      id: r.id,
      userId,
      type: r.type as never,
      content: r.content,
      importance: r.importance,
      tags: r.tags,
      createdAt: r.created_at.toISOString(),
      updatedAt: r.created_at.toISOString(),
    },
  }))
}

async function fallbackKeywordSearch(
  userId: string,
  query: string,
  limit: number
): Promise<MemorySearchResult[]> {
  const memories = await prisma.memoryItem.findMany({
    where: {
      userId,
      content: { contains: query, mode: 'insensitive' },
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    orderBy: { importance: 'desc' },
    take: limit,
  })

  return memories.map((m) => ({
    similarity: 0.5,
    item: {
      ...m,
      tags: m.tags as string[],
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
      expiresAt: m.expiresAt?.toISOString(),
    },
  }))
}

// Format retrieved memories into a system prompt context block
export function formatMemoriesForPrompt(memories: MemorySearchResult[]): string {
  if (memories.length === 0) return ''

  const lines = memories.map((m) => `- [${m.item.type}] ${m.item.content}`)
  return `\n\n## Relevant memories about the user:\n${lines.join('\n')}`
}
