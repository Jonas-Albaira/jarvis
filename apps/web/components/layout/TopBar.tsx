'use client'

import { UserButton } from '@clerk/nextjs'
import { Search, Command } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'

export function TopBar() {
  const { setCommandPaletteOpen } = useUIStore()

  return (
    <header className="flex h-14 items-center justify-between border-b border-jarvis-border bg-jarvis-bg-secondary/80 px-4 backdrop-blur-sm">
      {/* Command palette trigger */}
      <button
        onClick={() => setCommandPaletteOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-jarvis-border bg-jarvis-surface px-3 py-1.5 text-sm text-jarvis-text-muted transition-all hover:border-jarvis-border-bright hover:text-jarvis-text-secondary"
      >
        <Search size={14} />
        <span className="hidden sm:inline">Search or ask anything…</span>
        <span className="flex items-center gap-0.5 rounded border border-jarvis-border px-1 py-0.5 text-xs">
          <Command size={10} />
          <span>K</span>
        </span>
      </button>

      <div className="flex items-center gap-3">
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'h-8 w-8 rounded-lg ring-1 ring-jarvis-border',
            },
          }}
        />
      </div>
    </header>
  )
}
