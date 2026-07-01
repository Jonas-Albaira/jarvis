import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarOpen: boolean
  commandPaletteOpen: boolean
  fontSize: 'sm' | 'md' | 'lg'

  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleCommandPalette: () => void
  setCommandPaletteOpen: (open: boolean) => void
  setFontSize: (size: 'sm' | 'md' | 'lg') => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      commandPaletteOpen: false,
      fontSize: 'md',

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setFontSize: (size) => set({ fontSize: size }),
    }),
    { name: 'jarvis-ui', partialize: (s) => ({ sidebarOpen: s.sidebarOpen, fontSize: s.fontSize }) }
  )
)
