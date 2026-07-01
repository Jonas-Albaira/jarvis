'use client'

import { AnimatePresence } from 'framer-motion'
import { MessageBubble } from './MessageBubble'
import type { PendingMessage } from '@/types'

interface MessageListProps {
  messages: PendingMessage[]
  isStreaming: boolean
  onRegenerate: () => void
  onEdit: (messageId: string, newContent: string) => void
}

export function MessageList({ messages, isStreaming, onRegenerate, onEdit }: MessageListProps) {
  return (
    <AnimatePresence initial={false}>
      {messages.map((message, idx) => {
        const isLast = idx === messages.length - 1
        return (
          <MessageBubble
            key={message.id}
            message={message}
            onRegenerate={
              message.role === 'assistant' && isLast && !isStreaming
                ? onRegenerate
                : undefined
            }
            onEdit={
              message.role === 'user' && !isStreaming
                ? (newContent) => onEdit(message.id, newContent)
                : undefined
            }
          />
        )
      })}
    </AnimatePresence>
  )
}
