'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import {
  Copy,
  Check,
  RotateCcw,
  Pencil,
  X,
  Send,
  Wrench,
  ChevronDown,
  ChevronRight,
  Zap,
} from 'lucide-react'
import { cn, formatTime } from '@/lib/utils'
import { CodeBlock } from './CodeBlock'
import type { PendingMessage } from '@/types'

interface MessageBubbleProps {
  message: PendingMessage
  onRegenerate?: () => void
  onEdit?: (newContent: string) => void
}

// Shared ReactMarkdown component config
const markdownComponents = {
  code: CodeBlock,
} as Record<string, React.ComponentType<{ children?: React.ReactNode; className?: string; inline?: boolean }>>

export function MessageBubble({ message, onRegenerate, onEdit }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const isStreaming = message.status === 'streaming'
  const isError = message.status === 'error'
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(message.content)
  const editRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing) {
      editRef.current?.focus()
      editRef.current?.select()
      // Auto-resize to content
      if (editRef.current) {
        editRef.current.style.height = 'auto'
        editRef.current.style.height = `${editRef.current.scrollHeight}px`
      }
    }
  }, [isEditing])

  const submitEdit = () => {
    const trimmed = editValue.trim()
    if (!trimmed || trimmed === message.content) {
      setIsEditing(false)
      setEditValue(message.content)
      return
    }
    onEdit?.(trimmed)
    setIsEditing(false)
  }

  const cancelEdit = () => {
    setIsEditing(false)
    setEditValue(message.content)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn('group flex gap-3', isUser && 'flex-row-reverse')}
    >
      {/* Avatar */}
      <div
        className={cn(
          'mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
          isUser
            ? 'bg-jarvis-purple/20 text-jarvis-purple ring-1 ring-jarvis-purple/20'
            : 'bg-jarvis-accent/10 text-jarvis-accent ring-1 ring-jarvis-accent/20'
        )}
      >
        {isUser ? 'U' : 'J'}
      </div>

      <div className={cn('flex min-w-0 max-w-[82%] flex-col gap-1.5', isUser && 'items-end')}>
        {/* Tool call cards */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="flex w-full flex-col gap-1.5">
            {message.toolCalls.map((tc) => (
              <ToolCallCard key={tc.id} toolCall={tc} />
            ))}
          </div>
        )}

        {/* Message body */}
        {(message.content || isStreaming) && (
          <div
            className={cn(
              'relative rounded-2xl px-4 py-3 text-sm leading-relaxed',
              isUser
                ? 'rounded-tr-sm bg-jarvis-purple/15 text-jarvis-text-primary ring-1 ring-jarvis-purple/20'
                : 'rounded-tl-sm border border-jarvis-border bg-jarvis-surface text-jarvis-text-primary',
              isError && 'border-jarvis-error/30 bg-jarvis-error/5'
            )}
          >
            {/* Edit mode */}
            {isEditing ? (
              <div className="flex flex-col gap-2">
                <textarea
                  ref={editRef}
                  value={editValue}
                  onChange={(e) => {
                    setEditValue(e.target.value)
                    e.target.style.height = 'auto'
                    e.target.style.height = `${e.target.scrollHeight}px`
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitEdit() }
                    if (e.key === 'Escape') cancelEdit()
                  }}
                  className="w-full resize-none bg-transparent text-sm text-jarvis-text-primary focus:outline-none"
                  rows={1}
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    onClick={cancelEdit}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-jarvis-text-muted hover:bg-white/[0.05] hover:text-jarvis-text-secondary"
                  >
                    <X size={12} /> Cancel
                  </button>
                  <button
                    onClick={submitEdit}
                    className="flex items-center gap-1 rounded-lg bg-jarvis-accent/20 px-2.5 py-1 text-xs text-jarvis-accent hover:bg-jarvis-accent/30"
                  >
                    <Send size={12} /> Send
                  </button>
                </div>
              </div>
            ) : (
              <>
                {isUser ? (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <div
                    className={cn(
                      'prose prose-sm max-w-none',
                      isStreaming && !message.content && 'sr-only',
                      isStreaming && message.content && 'after:ml-0.5 after:inline-block after:h-[1em] after:w-[2px] after:animate-pulse after:bg-jarvis-accent after:align-middle after:content-[""]'
                    )}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                      components={markdownComponents}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                )}

                {/* Thinking dots when streaming with no content yet */}
                {isStreaming && !message.content && <ThinkingDots />}

                {isError && (
                  <p className="text-xs text-jarvis-error">
                    {message.content || 'Generation failed. Try again.'}
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {/* Footer: timestamp + actions */}
        <div
          className={cn(
            'flex items-center gap-1.5 px-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100',
            isUser && 'flex-row-reverse'
          )}
        >
          <span className="text-xs text-jarvis-text-muted">{formatTime(message.createdAt)}</span>

          {message.tokens && (
            <span className="flex items-center gap-0.5 text-xs text-jarvis-text-muted">
              <Zap size={10} />
              {message.tokens}
            </span>
          )}

          {isUser && !isStreaming && onEdit && (
            <ActionButton onClick={() => setIsEditing(true)} title="Edit message">
              <Pencil size={12} />
            </ActionButton>
          )}

          {!isUser && !isStreaming && (
            <>
              <CopyButton text={message.content} />
              {onRegenerate && (
                <ActionButton onClick={onRegenerate} title="Regenerate">
                  <RotateCcw size={12} />
                </ActionButton>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function ActionButton({
  onClick,
  title,
  children,
}: {
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex h-5 w-5 items-center justify-center rounded text-jarvis-text-muted hover:text-jarvis-text-secondary"
    >
      {children}
    </button>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={copy}
      title={copied ? 'Copied!' : 'Copy response'}
      className="flex h-5 w-5 items-center justify-center rounded text-jarvis-text-muted hover:text-jarvis-text-secondary"
    >
      {copied ? <Check size={12} className="text-jarvis-success" /> : <Copy size={12} />}
    </button>
  )
}

function ToolCallCard({
  toolCall,
}: {
  toolCall: NonNullable<PendingMessage['toolCalls']>[number]
}) {
  const [expanded, setExpanded] = useState(false)

  const statusStyles: Record<typeof toolCall.status, string> = {
    pending: 'border-jarvis-border text-jarvis-text-muted bg-transparent',
    running: 'border-jarvis-warning/30 bg-jarvis-warning/5 text-jarvis-warning',
    complete: 'border-jarvis-success/30 bg-jarvis-success/5 text-jarvis-success',
    error: 'border-jarvis-error/30 bg-jarvis-error/5 text-jarvis-error',
  }

  return (
    <div className={cn('w-full rounded-xl border px-3 py-2 text-xs', statusStyles[toolCall.status])}>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 text-left"
      >
        <Wrench size={12} className="shrink-0" />
        <span className="flex-1 font-mono font-medium">{toolCall.name}</span>
        {toolCall.status === 'running' ? (
          <span className="h-3 w-3 animate-spin rounded-full border border-current border-t-transparent" />
        ) : (
          expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />
        )}
      </button>

      {expanded && (
        <div className="mt-2 flex flex-col gap-2 border-t border-current/20 pt-2 font-mono">
          <div>
            <p className="mb-0.5 text-[10px] font-sans font-medium uppercase tracking-wider opacity-50">
              Input
            </p>
            <pre className="whitespace-pre-wrap break-all text-[11px] opacity-80">
              {JSON.stringify(toolCall.arguments, null, 2)}
            </pre>
          </div>
          {toolCall.result !== undefined && (
            <div>
              <p className="mb-0.5 text-[10px] font-sans font-medium uppercase tracking-wider opacity-50">
                Output
              </p>
              <pre className="whitespace-pre-wrap break-all text-[11px] opacity-80">
                {JSON.stringify(toolCall.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-jarvis-accent/50"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  )
}
