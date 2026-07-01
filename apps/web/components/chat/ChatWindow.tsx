'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useChat } from '@/hooks/useChat'
import { useConversations } from '@/hooks/useConversations'
import { useGlobalKeyboard } from '@/hooks/useKeyboard'
import { MessageBubble } from './MessageBubble'
import { InputBar } from './InputBar'

const SUGGESTED_PROMPTS = [
  'What can you help me with?',
  'Summarize the latest trends in AI',
  'Write a TypeScript utility for deep object merging',
  'Help me plan my week',
]

interface ChatWindowProps {
  // When provided, loads that conversation on mount
  conversationId?: string
}

export function ChatWindow({ conversationId: initialId }: ChatWindowProps) {
  useGlobalKeyboard()

  const { messages, isStreaming, conversationId, sendMessage, stopStreaming, regenerate, editAndResend, loadConversation } =
    useChat()
  const { refresh } = useConversations()
  const bottomRef = useRef<HTMLDivElement>(null)
  const prevMessageCount = useRef(0)

  // Load conversation from URL param on mount
  useEffect(() => {
    if (initialId) void loadConversation(initialId)
  }, [initialId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    const count = messages.length
    if (count !== prevMessageCount.current) {
      prevMessageCount.current = count
      bottomRef.current?.scrollIntoView({ behavior: count === 1 ? 'instant' : 'smooth' })
    }
  }, [messages.length])

  // Also scroll while streaming (content delta)
  const lastMsg = messages[messages.length - 1]
  const lastContent = lastMsg?.content ?? ''
  useEffect(() => {
    if (isStreaming) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [lastContent, isStreaming])

  // Refresh conversation list after a new AI response completes
  useEffect(() => {
    if (!isStreaming && messages.length > 0) {
      void refresh()
    }
  }, [isStreaming]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSend = async (content: string) => {
    await sendMessage(content)
  }

  return (
    <div className="relative flex h-full flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {messages.length === 0 ? (
            <EmptyState onPromptClick={handleSend} />
          ) : (
            <div className="flex flex-col gap-6 py-6">
              <AnimatePresence initial={false}>
                {messages.map((message, idx) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    onRegenerate={
                      message.role === 'assistant' && idx === messages.length - 1 && !isStreaming
                        ? () => void regenerate()
                        : undefined
                    }
                    onEdit={
                      message.role === 'user' && !isStreaming
                        ? (newContent) => void editAndResend(message.id, newContent)
                        : undefined
                    }
                  />
                ))}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input bar */}
      <div className="mx-auto w-full max-w-3xl">
        <InputBar
          onSend={(content) => void handleSend(content)}
          onStop={stopStreaming}
          isStreaming={isStreaming}
        />
      </div>
    </div>
  )
}

function EmptyState({ onPromptClick }: { onPromptClick: (content: string) => void }) {
  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col items-center justify-center gap-8 pb-20">
      <div className="relative">
        <div className="absolute -inset-4 rounded-full bg-jarvis-accent/10 blur-2xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-jarvis-accent/30 bg-jarvis-accent/10 shadow-glow-accent">
          <Sparkles size={28} className="text-jarvis-accent" />
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-xl font-semibold text-jarvis-text-primary">How can I help you today?</h2>
        <p className="mt-1.5 text-sm text-jarvis-text-secondary">
          I can reason, write, code, search the web, and use tools.
        </p>
      </div>

      <div className="grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <motion.button
            key={prompt}
            whileHover={{ scale: 1.01, borderColor: 'rgba(0, 212, 255, 0.3)' }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onPromptClick(prompt)}
            className="rounded-xl border border-jarvis-border bg-jarvis-surface px-4 py-3 text-left text-sm text-jarvis-text-secondary transition-colors duration-150 hover:bg-jarvis-accent/5 hover:text-jarvis-text-primary"
          >
            {prompt}
          </motion.button>
        ))}
      </div>

      <p className="text-xs text-jarvis-text-muted">
        ⌘K to open command palette · ⌘N for new chat · Esc to stop generation
      </p>
    </div>
  )
}
