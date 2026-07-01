import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PendingMessage, Conversation } from '@/types'

interface ChatState {
  conversationId: string | null
  messages: PendingMessage[]
  isStreaming: boolean
  streamController: AbortController | null

  conversations: Conversation[]
  conversationsLoaded: boolean

  // Message actions
  setConversationId: (id: string | null) => void
  addMessage: (message: PendingMessage) => void
  updateMessage: (id: string, updates: Partial<PendingMessage>) => void
  appendToMessage: (id: string, delta: string) => void
  removeMessagesFrom: (fromIndex: number) => void
  loadMessages: (conversationId: string, messages: PendingMessage[]) => void

  // Stream control
  setStreaming: (streaming: boolean, controller?: AbortController) => void
  stopStreaming: () => void

  // Conversation list
  setConversations: (conversations: Conversation[]) => void
  upsertConversation: (conversation: Conversation) => void
  removeConversation: (id: string) => void
  startNewConversation: () => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversationId: null,
      messages: [],
      isStreaming: false,
      streamController: null,
      conversations: [],
      conversationsLoaded: false,

      setConversationId: (id) => set({ conversationId: id }),

      addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),

      updateMessage: (id, updates) =>
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        })),

      appendToMessage: (id, delta) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === id ? { ...m, content: m.content + delta } : m
          ),
        })),

      removeMessagesFrom: (fromIndex) =>
        set((state) => ({ messages: state.messages.slice(0, fromIndex) })),

      loadMessages: (conversationId, messages) =>
        set({ conversationId, messages }),

      setStreaming: (streaming, controller) =>
        set({ isStreaming: streaming, streamController: controller ?? null }),

      stopStreaming: () => {
        get().streamController?.abort()
        set({ isStreaming: false, streamController: null })
        set((state) => ({
          messages: state.messages.map((m) =>
            m.status === 'streaming' ? { ...m, status: 'complete' } : m
          ),
        }))
      },

      setConversations: (conversations) =>
        set({ conversations, conversationsLoaded: true }),

      upsertConversation: (conversation) =>
        set((state) => {
          const exists = state.conversations.find((c) => c.id === conversation.id)
          if (exists) {
            return {
              conversations: state.conversations.map((c) =>
                c.id === conversation.id ? conversation : c
              ),
            }
          }
          return { conversations: [conversation, ...state.conversations] }
        }),

      removeConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          conversationId: state.conversationId === id ? null : state.conversationId,
          messages: state.conversationId === id ? [] : state.messages,
        })),

      startNewConversation: () =>
        set({ conversationId: null, messages: [] }),
    }),
    {
      name: 'jarvis-chat',
      partialize: (state) => ({
        conversations: state.conversations,
        conversationsLoaded: state.conversationsLoaded,
      }),
    }
  )
)
