// Re-export shared types and add frontend-specific extensions
export type {
  Message,
  MessageRole,
  MessageStatus,
  Conversation,
  ToolCall,
  StreamEvent,
  Attachment,
  MemoryItem,
  MemoryType,
} from '@jarvis/shared'

// Client-side only — message being constructed before persist
export interface PendingMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  status: 'pending' | 'streaming' | 'complete' | 'error'
  tokens?: number
  toolCalls?: Array<{
    id: string
    name: string
    arguments: Record<string, unknown>
    result?: unknown
    status: 'pending' | 'running' | 'complete' | 'error'
  }>
  createdAt: string
}

export interface UIState {
  sidebarOpen: boolean
  commandPaletteOpen: boolean
  theme: 'dark' | 'light'
  fontSize: 'sm' | 'md' | 'lg'
}
