import type { Response } from 'express'
import type OpenAI from 'openai'
import type { StreamEvent, TokenUsage } from '@jarvis/shared'
import { logger } from '../../utils/logger'

export interface StreamCompletionResult {
  content: string
  toolCalls: OpenAI.Chat.ChatCompletionMessageToolCall[]
  usage?: TokenUsage
}

export function writeSSE(res: Response, event: StreamEvent): void {
  res.write(`data: ${JSON.stringify(event)}\n\n`)
}

export function initSSE(res: Response): void {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()
}

// Streams one OpenAI completion turn to the client.
// Returns assembled content, tool calls, and token usage for the caller to act on.
export async function streamCompletion(
  res: Response,
  stream: AsyncIterable<OpenAI.Chat.ChatCompletionChunk>
): Promise<StreamCompletionResult> {
  let fullContent = ''
  const toolCallsMap = new Map<number, OpenAI.Chat.ChatCompletionMessageToolCall>()
  let usage: TokenUsage | undefined

  try {
    for await (const chunk of stream) {
      // Last chunk with usage stats (requires stream_options: { include_usage: true })
      if (chunk.usage) {
        usage = {
          promptTokens: chunk.usage.prompt_tokens,
          completionTokens: chunk.usage.completion_tokens,
          totalTokens: chunk.usage.total_tokens,
        }
      }

      const choice = chunk.choices[0]
      if (!choice) continue

      const { delta, finish_reason } = choice

      if (delta?.content) {
        fullContent += delta.content
        writeSSE(res, { type: 'content_delta', delta: delta.content })
      }

      if (delta?.tool_calls) {
        for (const tc of delta.tool_calls) {
          const existing = toolCallsMap.get(tc.index) ?? {
            id: '',
            type: 'function' as const,
            function: { name: '', arguments: '' },
          }

          if (tc.id) existing.id = tc.id
          if (tc.function?.name) existing.function.name = tc.function.name
          existing.function.arguments += tc.function?.arguments ?? ''

          toolCallsMap.set(tc.index, existing)
        }
      }

      if (finish_reason === 'stop' || finish_reason === 'tool_calls') break
    }
  } catch (err) {
    logger.error({ err }, 'Stream error during completion')
    writeSSE(res, { type: 'error', error: 'Stream interrupted' })
  }

  return {
    content: fullContent,
    toolCalls: Array.from(toolCallsMap.values()),
    usage,
  }
}
