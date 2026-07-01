'use client'

import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { useChatStore } from '@/stores/chatStore'
import { createApiClient } from '@/lib/api'
import type { Conversation } from '@/types'

export function useConversations() {
  const { getToken } = useAuth()
  const { conversations, conversationsLoaded, setConversations, removeConversation } = useChatStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const token = await getToken()
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const api = createApiClient(token)
      const data = await api.chat.conversations() as { conversations: Conversation[] }
      setConversations(data.conversations)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [getToken, setConversations])

  // Load on mount if not already loaded
  useEffect(() => {
    if (!conversationsLoaded) void refresh()
  }, [conversationsLoaded, refresh])

  const deleteConversation = useCallback(
    async (id: string) => {
      const token = await getToken()
      if (!token) return

      try {
        const api = createApiClient(token)
        await api.chat.deleteConversation(id)
        removeConversation(id)
      } catch (err) {
        console.error('Failed to delete conversation:', err)
      }
    },
    [getToken, removeConversation]
  )

  const renameConversation = useCallback(
    async (id: string, title: string) => {
      const token = await getToken()
      if (!token) return

      try {
        const api = createApiClient(token)
        await api.chat.renameConversation(id, title)
        // Optimistic update in store
        const { conversations } = useChatStore.getState()
        const updated = conversations.find((c) => c.id === id)
        if (updated) {
          useChatStore.getState().upsertConversation({ ...updated, title })
        }
      } catch (err) {
        console.error('Failed to rename conversation:', err)
      }
    },
    [getToken]
  )

  return {
    conversations,
    loading,
    error,
    refresh,
    deleteConversation,
    renameConversation,
  }
}
