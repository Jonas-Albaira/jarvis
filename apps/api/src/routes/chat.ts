import { Router } from 'express'
import { z } from 'zod'
import type OpenAI from 'openai'
import { prisma } from '@jarvis/database'
import { requireAuth } from '../middleware/auth'
import { openai } from '../services/ai/client'
import { initSSE, writeSSE, streamCompletion } from '../services/ai/streaming'
import {
  getConversationHistory,
  ensureConversation,
  persistMessage,
  autoTitleConversation,
} from '../services/memory/shortTerm'
import { searchMemory, formatMemoriesForPrompt } from '../services/memory/longTerm'
import { buildSystemPrompt } from '../prompts/system'
import { toolRegistry } from '../tools'
import { ValidationError, NotFoundError } from '../utils/errors'
import { env } from '../config/env'
import { logger } from '../utils/logger'

const router = Router()
router.use(requireAuth)

// ─── POST /api/chat ───────────────────────────────────────────────────────────
// SSE streaming endpoint with a full agentic tool-call loop.
// Protocol:
//   1. { type: 'meta', conversationId, messageId }
//   2. { type: 'content_delta', delta } × N
//   3. { type: 'tool_call', toolCall } — assistant is calling a tool
//   4. { type: 'tool_result', toolCall } — tool returned
//   5. (loop back to 2 for follow-up completion)
//   6. { type: 'done', usage }

const sendMessageSchema = z.object({
  conversationId: z.string().optional(),
  content: z.string().min(1).max(32000),
})

const MAX_TOOL_ITERATIONS = 5

router.post('/', async (req, res) => {
  const parsed = sendMessageSchema.safeParse(req.body)
  if (!parsed.success) throw new ValidationError(parsed.error.message)

  const { content, conversationId: reqConvId } = parsed.data
  const { userId } = req

  const conversationId = await ensureConversation(userId, reqConvId)
  const userMessageId = await persistMessage({ conversationId, role: 'user', content })
  void autoTitleConversation(conversationId, content)

  const memories = await searchMemory({ userId, query: content, limit: 5 })
  const memoryContext = formatMemoriesForPrompt(memories)

  // Build initial OpenAI message array
  const history = await getConversationHistory(conversationId, 20)
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: buildSystemPrompt({ memories: memoryContext }) },
    ...history,
  ]

  initSSE(res)
  writeSSE(res, { type: 'meta', conversationId, messageId: userMessageId })

  let totalUsage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 }
  let iterations = 0

  // Agentic loop — keeps going until GPT returns no tool calls or we hit the limit
  while (iterations < MAX_TOOL_ITERATIONS) {
    iterations++

    const stream = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages,
      tools: toolRegistry.getOpenAITools(),
      tool_choice: 'auto',
      stream: true,
      stream_options: { include_usage: true },
      temperature: 0.7,
      max_tokens: 4096,
    })

    const { content: assistantContent, toolCalls, usage } = await streamCompletion(res, stream)

    // Accumulate token usage across loop iterations
    if (usage) {
      totalUsage.promptTokens += usage.promptTokens
      totalUsage.completionTokens += usage.completionTokens
      totalUsage.totalTokens += usage.totalTokens
    }

    // Persist whatever text content was generated
    if (assistantContent) {
      await persistMessage({
        conversationId,
        role: 'assistant',
        content: assistantContent,
        model: env.OPENAI_MODEL,
        tokens: usage?.completionTokens,
      })
    }

    // No tool calls → done
    if (toolCalls.length === 0) {
      writeSSE(res, { type: 'done', usage: totalUsage })
      break
    }

    // Build the tool-use assistant message to add to history
    const assistantToolMessage: OpenAI.Chat.ChatCompletionMessageParam = {
      role: 'assistant',
      content: assistantContent || null,
      tool_calls: toolCalls.map((tc) => ({
        id: tc.id,
        type: 'function' as const,
        function: { name: tc.function.name, arguments: tc.function.arguments },
      })),
    }
    messages.push(assistantToolMessage)

    // Execute each tool and stream the result
    for (const tc of toolCalls) {
      let args: Record<string, unknown> = {}
      try {
        args = JSON.parse(tc.function.arguments) as Record<string, unknown>
      } catch {
        logger.warn({ tc: tc.function.name }, 'Failed to parse tool call arguments')
      }

      writeSSE(res, {
        type: 'tool_call',
        toolCall: { id: tc.id, name: tc.function.name, arguments: args, status: 'running' },
      })

      const result = await toolRegistry.execute(tc.function.name, args, {
        userId,
        conversationId,
        messageId: userMessageId,
      })

      const resultContent = result.success
        ? JSON.stringify(result.data)
        : `Error: ${result.error}`

      writeSSE(res, {
        type: 'tool_result',
        toolCall: {
          id: tc.id,
          name: tc.function.name,
          arguments: args,
          result: result.data ?? result.error,
          status: result.success ? 'complete' : 'error',
        },
      })

      // Add tool result to message history for next iteration
      messages.push({ role: 'tool', tool_call_id: tc.id, content: resultContent })
    }

    // If max iterations hit, bail out gracefully
    if (iterations === MAX_TOOL_ITERATIONS) {
      writeSSE(res, { type: 'done', usage: totalUsage })
    }
  }

  res.end()
})

// ─── GET /api/chat/conversations ─────────────────────────────────────────────

router.get('/conversations', async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1))
  const pageSize = Math.min(50, Number(req.query.pageSize ?? 20))

  const [conversations, total] = await Promise.all([
    prisma.conversation.findMany({
      where: { userId: req.userId },
      orderBy: { lastMessageAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        summary: true,
        messageCount: true,
        lastMessageAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.conversation.count({ where: { userId: req.userId } }),
  ])

  res.json({ conversations, total, page, pageSize })
})

// ─── GET /api/chat/conversations/:id/messages ─────────────────────────────────

router.get('/conversations/:id/messages', async (req, res) => {
  const conversation = await prisma.conversation.findFirst({
    where: { id: req.params.id, userId: req.userId },
  })
  if (!conversation) throw new NotFoundError('Conversation')

  const messages = await prisma.message.findMany({
    where: { conversationId: req.params.id },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      role: true,
      content: true,
      status: true,
      toolCalls: true,
      tokens: true,
      model: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  res.json({ messages, conversation })
})

// ─── PATCH /api/chat/conversations/:id ────────────────────────────────────────

router.patch('/conversations/:id', async (req, res) => {
  const { title } = req.body as { title?: string }
  if (!title?.trim()) throw new ValidationError('title is required')

  const conversation = await prisma.conversation.findFirst({
    where: { id: req.params.id, userId: req.userId },
  })
  if (!conversation) throw new NotFoundError('Conversation')

  const updated = await prisma.conversation.update({
    where: { id: req.params.id },
    data: { title: title.trim().slice(0, 100) },
  })

  res.json(updated)
})

// ─── DELETE /api/chat/conversations/:id ───────────────────────────────────────

router.delete('/conversations/:id', async (req, res) => {
  const conversation = await prisma.conversation.findFirst({
    where: { id: req.params.id, userId: req.userId },
  })
  if (!conversation) throw new NotFoundError('Conversation')

  await prisma.conversation.delete({ where: { id: req.params.id } })
  res.status(204).send()
})

export default router
