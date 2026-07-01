'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Pencil, Check, X, MessageSquare } from 'lucide-react'
import { useConversations } from '@/hooks/useConversations'
import { useChatStore } from '@/stores/chatStore'
import { formatRelativeTime } from '@jarvis/shared'
import { cn } from '@/lib/utils'

interface ConversationListProps {
  collapsed?: boolean
}

export function ConversationList({ collapsed }: ConversationListProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { conversations, loading, deleteConversation, renameConversation } = useConversations()
  const activeId = useChatStore((s) => s.conversationId)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const renameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (renamingId) renameRef.current?.focus()
  }, [renamingId])

  const startRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setRenamingId(id)
    setRenameValue(currentTitle)
  }

  const submitRename = async (id: string) => {
    if (renameValue.trim()) await renameConversation(id, renameValue.trim())
    setRenamingId(null)
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    await deleteConversation(id)
    if (activeId === id) router.push('/dashboard/chat')
  }

  const navigateTo = (id: string) => {
    router.push(`/dashboard/chat/${id}`)
  }

  if (conversations.length === 0 && !loading) return null

  return (
    <div className="flex flex-col gap-0.5">
      {!collapsed && (
        <p className="mb-1 px-3 text-[10px] font-medium uppercase tracking-widest text-jarvis-text-muted">
          Recent
        </p>
      )}

      {loading && conversations.length === 0 ? (
        <ConversationSkeleton collapsed={collapsed} />
      ) : (
        <AnimatePresence initial={false}>
          {conversations.slice(0, 30).map((conversation) => {
            const isActive =
              activeId === conversation.id ||
              pathname === `/dashboard/chat/${conversation.id}`

            return (
              <motion.div
                key={conversation.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div
                  onClick={() => navigateTo(conversation.id)}
                  className={cn(
                    'group/item relative flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm transition-all duration-150',
                    collapsed ? 'justify-center' : '',
                    isActive
                      ? 'bg-jarvis-accent/10 text-jarvis-accent'
                      : 'text-jarvis-text-secondary hover:bg-white/[0.04] hover:text-jarvis-text-primary'
                  )}
                >
                  {collapsed ? (
                    <MessageSquare size={15} className="shrink-0" />
                  ) : (
                    <>
                      {/* Title / rename input */}
                      <div className="min-w-0 flex-1">
                        {renamingId === conversation.id ? (
                          <input
                            ref={renameRef}
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') void submitRename(conversation.id)
                              if (e.key === 'Escape') setRenamingId(null)
                            }}
                            onBlur={() => void submitRename(conversation.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-transparent text-sm text-jarvis-text-primary focus:outline-none"
                          />
                        ) : (
                          <p className="truncate text-sm leading-snug">{conversation.title}</p>
                        )}
                        <p className="text-[10px] text-jarvis-text-muted">
                          {formatRelativeTime(conversation.lastMessageAt)}
                        </p>
                      </div>

                      {/* Action buttons — visible on hover */}
                      {renamingId === conversation.id ? (
                        <div className="flex shrink-0 gap-0.5">
                          <button
                            onClick={(e) => { e.stopPropagation(); void submitRename(conversation.id) }}
                            className="rounded p-1 text-jarvis-success hover:bg-jarvis-success/10"
                          >
                            <Check size={11} />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setRenamingId(null) }}
                            className="rounded p-1 text-jarvis-text-muted hover:bg-white/[0.05]"
                          >
                            <X size={11} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity duration-100 group-hover/item:opacity-100">
                          <button
                            onClick={(e) => startRename(conversation.id, conversation.title, e)}
                            className="rounded p-1 text-jarvis-text-muted hover:bg-white/[0.05] hover:text-jarvis-text-secondary"
                          >
                            <Pencil size={11} />
                          </button>
                          <button
                            onClick={(e) => void handleDelete(conversation.id, e)}
                            className="rounded p-1 text-jarvis-text-muted hover:bg-jarvis-error/10 hover:text-jarvis-error"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      )}
    </div>
  )
}

function ConversationSkeleton({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="flex flex-col gap-1 px-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col gap-1 py-2">
          {!collapsed && (
            <>
              <div
                className="h-3 animate-pulse rounded bg-jarvis-surface-2"
                style={{ width: `${60 + i * 15}%` }}
              />
              <div className="h-2 w-12 animate-pulse rounded bg-jarvis-surface-2" />
            </>
          )}
          {collapsed && <div className="h-5 w-5 animate-pulse rounded bg-jarvis-surface-2" />}
        </div>
      ))}
    </div>
  )
}
