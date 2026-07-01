'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquare,
  Brain,
  Settings,
  LayoutDashboard,
  Plus,
  ChevronLeft,
} from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { useChatStore } from '@/stores/chatStore'
import { ConversationList } from '@/components/chat/ConversationList'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/memory', label: 'Memory', icon: Brain },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { startNewConversation } = useChatStore()

  const handleNewChat = () => {
    startNewConversation()
    router.push('/dashboard/chat')
  }

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 240 : 64 }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex h-full flex-col overflow-hidden border-r border-jarvis-border bg-jarvis-bg-secondary"
    >
      {/* Logo + collapse */}
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-jarvis-accent/20 text-xs font-bold text-jarvis-accent">
                J
              </div>
              <span className="text-sm font-bold tracking-wide text-gradient">JARVIS</span>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={toggleSidebar}
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-jarvis-text-muted hover:bg-white/[0.05] hover:text-jarvis-text-secondary"
        >
          <motion.div
            animate={{ rotate: sidebarOpen ? 0 : 180 }}
            transition={{ duration: 0.22 }}
          >
            <ChevronLeft size={15} />
          </motion.div>
        </button>
      </div>

      {/* New Chat button */}
      <div className="shrink-0 px-3 pb-2">
        <button
          onClick={handleNewChat}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-xl border border-jarvis-accent/25 bg-jarvis-accent/10 px-3 py-2 text-sm text-jarvis-accent transition-all duration-150 hover:bg-jarvis-accent/15 hover:border-jarvis-accent/40',
            !sidebarOpen && 'justify-center px-0'
          )}
        >
          <Plus size={15} className="shrink-0" />
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden whitespace-nowrap font-medium"
              >
                New Chat
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Nav items */}
      <nav className="shrink-0 px-3 pb-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'mb-0.5 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-all duration-150',
                isActive
                  ? 'bg-white/[0.06] text-jarvis-text-primary'
                  : 'text-jarvis-text-secondary hover:bg-white/[0.04] hover:text-jarvis-text-primary',
                !sidebarOpen && 'justify-center px-0'
              )}
            >
              <Icon size={15} className="shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          )
        })}
      </nav>

      {/* Divider */}
      <div className="mx-3 mb-2 h-px shrink-0 bg-jarvis-border" />

      {/* Conversation list — scrollable */}
      <div className="min-h-0 flex-1 overflow-y-auto px-0 pb-2">
        {sidebarOpen ? (
          <div className="px-3">
            <ConversationList collapsed={false} />
          </div>
        ) : (
          <div className="px-3">
            <ConversationList collapsed />
          </div>
        )}
      </div>

      {/* Bottom glow accent */}
      <div className="h-px shrink-0 bg-gradient-to-r from-transparent via-jarvis-accent/20 to-transparent" />
    </motion.aside>
  )
}
