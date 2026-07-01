'use client'

import { useEffect } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { useChatStore } from '@/stores/chatStore'

export function useGlobalKeyboard() {
  const { toggleCommandPalette } = useUIStore()
  const { stopStreaming, startNewConversation } = useChatStore()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey

      // ⌘K — command palette
      if (meta && e.key === 'k') {
        e.preventDefault()
        toggleCommandPalette()
        return
      }

      // ⌘N — new conversation
      if (meta && e.key === 'n') {
        e.preventDefault()
        startNewConversation()
        return
      }

      // Escape — stop generation
      if (e.key === 'Escape') {
        stopStreaming()
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleCommandPalette, stopStreaming, startNewConversation])
}
