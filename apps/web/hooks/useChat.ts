'use client'

import { useCallback } from 'react'
import { useAuth } from '@clerk/nextjs'
import { useChatStore } from '@/stores/chatStore'
import { sendMessage, createApiClient } from '@/lib/api'
import { readSSEStream } from './useStream'
import { generateId } from '@jarvis/shared'
import type { PendingMessage } from '@/types'

export function useChat() {
  const { getToken } = useAuth()
  const store = useChatStore()

  // ─── Internal streaming runner ──────────────────────────────────────────────
  // All send operations funnel through here. Reads store state via getState()
  // inside the async body to avoid stale-closure bugs with useCallback deps.

  const runStream = useCallback(
    async (content: string, overrideConversationId?: string) => {
      const token = await getToken()
      if (!token) throw new Error('Not authenticated')

      const { isStreaming, conversationId: storeConvId } = useChatStore.getState()
      if (isStreaming) return

      const assistantId = generateId('msg')

      useChatStore.getState().addMessage({
        id: assistantId,
        role: 'assistant',
        content: '',
        status: 'streaming',
        toolCalls: [],
        createdAt: new Date().toISOString(),
      })

      const controller = new AbortController()
      useChatStore.getState().setStreaming(true, controller)

      try {
        const response = await sendMessage(token, {
          content,
          conversationId: overrideConversationId ?? storeConvId ?? undefined,
        })

        if (!response.ok) {
          const body = await response.json().catch(() => ({})) as { error?: { message?: string } }
          throw new Error(body.error?.message ?? `API ${response.status}`)
        }

        for await (const event of readSSEStream(response)) {
          if (controller.signal.aborted) break

          switch (event.type) {
            case 'meta':
              if (event.conversationId) {
                useChatStore.getState().setConversationId(event.conversationId)
              }
              break

            case 'content_delta':
              if (event.delta) useChatStore.getState().appendToMessage(assistantId, event.delta)
              break

            case 'tool_call':
              if (event.toolCall) {
                const current = useChatStore.getState().messages.find((m) => m.id === assistantId)
                useChatStore.getState().updateMessage(assistantId, {
                  toolCalls: [...(current?.toolCalls ?? []), event.toolCall],
                })
              }
              break

            case 'tool_result':
              if (event.toolCall) {
                const current = useChatStore.getState().messages.find((m) => m.id === assistantId)
                useChatStore.getState().updateMessage(assistantId, {
                  toolCalls: current?.toolCalls?.map((tc) =>
                    tc.id === event.toolCall!.id ? { ...tc, ...event.toolCall } : tc
                  ),
                })
              }
              break

            case 'done':
              useChatStore.getState().updateMessage(assistantId, {
                status: 'complete',
                tokens: event.usage?.completionTokens,
              })
              break

            case 'error':
              useChatStore.getState().updateMessage(assistantId, {
                status: 'error',
                content: event.error ?? 'Something went wrong.',
              })
              break
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          useChatStore.getState().updateMessage(assistantId, {
            status: 'error',
            content: (err as Error).message ?? 'Something went wrong. Please try again.',
          })
        }
      } finally {
        useChatStore.getState().setStreaming(false)
      }
    },
    [getToken]
  )

  // ─── Send a new message ─────────────────────────────────────────────────────

  const sendChatMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return

      useChatStore.getState().addMessage({
        id: generateId('msg'),
        role: 'user',
        content,
        status: 'complete',
        createdAt: new Date().toISOString(),
      })

      await runStream(content)
    },
    [runStream]
  )

  // ─── Regenerate last assistant response ─────────────────────────────────────

  const regenerate = useCallback(async () => {
    const { messages } = useChatStore.getState()

    // Find the last user message before the last assistant message
    const lastAssistantIdx = [...messages].reverse().findIndex((m) => m.role === 'assistant')
    if (lastAssistantIdx === -1) return

    const assistantIdx = messages.length - 1 - lastAssistantIdx

    // Find the user message that preceded it
    const userMsg = [...messages].slice(0, assistantIdx).reverse().find((m) => m.role === 'user')
    if (!userMsg) return

    useChatStore.getState().removeMessagesFrom(assistantIdx)
    await runStream(userMsg.content)
  }, [runStream])

  // ─── Edit a previous user message and re-run from that point ───────────────

  const editAndResend = useCallback(
    async (messageId: string, newContent: string) => {
      if (!newContent.trim()) return

      const { messages } = useChatStore.getState()
      const msgIndex = messages.findIndex((m) => m.id === messageId)
      if (msgIndex === -1) return

      // Remove the edited message and everything after it
      useChatStore.getState().removeMessagesFrom(msgIndex)

      // Add the edited message
      useChatStore.getState().addMessage({
        id: generateId('msg'),
        role: 'user',
        content: newContent,
        status: 'complete',
        createdAt: new Date().toISOString(),
      })

      await runStream(newContent)
    },
    [runStream]
  )

  // ─── Load an existing conversation from the API ─────────────────────────────

  const loadConversation = useCallback(
    async (id: string) => {
      // Skip if already loaded
      if (useChatStore.getState().conversationId === id) return

      const token = await getToken()
      if (!token) return

      try {
        const api = createApiClient(token)
        const data = await api.chat.messages(id) as {
          messages: Array<{
            id: string
            role: 'user' | 'assistant' | 'system' | 'tool'
            content: string
            status: string
            toolCalls: unknown
            tokens?: number
            createdAt: string
          }>
        }

        const pending: PendingMessage[] = data.messages
          .filter((m) => m.role === 'user' || m.role === 'assistant')
          .map((m) => ({
            id: m.id,
            role: m.role as 'user' | 'assistant',
            content: m.content,
            status: 'complete' as const,
            toolCalls: Array.isArray(m.toolCalls) ? (m.toolCalls as PendingMessage['toolCalls']) : [],
            tokens: m.tokens ?? undefined,
            createdAt: m.createdAt,
          }))

        useChatStore.getState().loadMessages(id, pending)
      } catch (err) {
        console.error('Failed to load conversation:', err)
      }
    },
    [getToken]
  )

  return {
    messages: store.messages,
    isStreaming: store.isStreaming,
    conversationId: store.conversationId,
    sendMessage: sendChatMessage,
    stopStreaming: store.stopStreaming,
    regenerate,
    editAndResend,
    loadConversation,
  }
}
