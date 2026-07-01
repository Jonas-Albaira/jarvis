'use client'

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Square, Paperclip, Mic } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InputBarProps {
  onSend: (content: string) => void
  onStop: () => void
  isStreaming: boolean
  disabled?: boolean
}

export function InputBar({ onSend, onStop, isStreaming, disabled }: InputBarProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || isStreaming || disabled) return

    onSend(trimmed)
    setValue('')

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }, [value, isStreaming, disabled, onSend])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)

    // Auto-resize textarea
    const target = e.target
    target.style.height = 'auto'
    target.style.height = `${Math.min(target.scrollHeight, 200)}px`
  }

  const canSend = value.trim().length > 0 && !isStreaming && !disabled

  return (
    <div className="border-t border-jarvis-border bg-jarvis-bg-secondary/80 px-4 py-4 backdrop-blur-sm">
      <div
        className={cn(
          'flex items-end gap-2 rounded-2xl border bg-jarvis-surface px-4 py-3 transition-all duration-200',
          isStreaming
            ? 'border-jarvis-accent/30 shadow-glow-sm'
            : 'border-jarvis-border focus-within:border-jarvis-accent/40 focus-within:shadow-glow-sm'
        )}
      >
        {/* Attachment button */}
        <button
          disabled
          className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-jarvis-text-muted opacity-50"
          title="Attachments coming soon"
        >
          <Paperclip size={16} />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={isStreaming ? 'JARVIS is thinking…' : 'Ask anything… (⏎ to send, ⇧⏎ newline)'}
          disabled={isStreaming || disabled}
          rows={1}
          className={cn(
            'flex-1 resize-none bg-transparent text-sm text-jarvis-text-primary placeholder:text-jarvis-text-muted focus:outline-none',
            'min-h-[28px] max-h-[200px] py-0.5 leading-relaxed',
            (isStreaming || disabled) && 'opacity-60'
          )}
        />

        {/* Voice button */}
        <button
          disabled
          className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-jarvis-text-muted opacity-50"
          title="Voice coming in Phase 3"
        >
          <Mic size={16} />
        </button>

        {/* Send / Stop button */}
        <AnimatePresence mode="wait">
          {isStreaming ? (
            <motion.button
              key="stop"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={onStop}
              className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-jarvis-error/20 text-jarvis-error hover:bg-jarvis-error/30"
            >
              <Square size={14} fill="currentColor" />
            </motion.button>
          ) : (
            <motion.button
              key="send"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: canSend ? 1 : 0.4 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={handleSend}
              disabled={!canSend}
              className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-jarvis-accent text-jarvis-bg transition-all hover:bg-jarvis-accent/90 disabled:pointer-events-none"
            >
              <Send size={14} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-2 text-center text-xs text-jarvis-text-muted">
        JARVIS can make mistakes. Verify important information.
      </p>
    </div>
  )
}
