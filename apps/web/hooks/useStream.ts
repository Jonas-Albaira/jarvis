'use client'

import type { StreamEvent } from '@jarvis/shared'

function parseSSELine(line: string): StreamEvent | null {
  if (!line.startsWith('data: ')) return null
  const json = line.slice(6).trim()
  if (!json || json === '[DONE]') return null

  try {
    return JSON.parse(json) as StreamEvent
  } catch {
    return null
  }
}

// Yields parsed StreamEvents from an SSE fetch response.
// Caller is responsible for handling each event type.
export async function* readSSEStream(response: Response): AsyncGenerator<StreamEvent> {
  const reader = response.body?.getReader()
  if (!reader) throw new Error('Response has no body')

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) continue
        const event = parseSSELine(trimmed)
        if (event) yield event
      }
    }
  } finally {
    reader.releaseLock()
  }
}
