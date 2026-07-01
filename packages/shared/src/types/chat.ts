// ─── Chat & Message Types ────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant' | 'system' | 'tool'

export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'error'

export interface Attachment {
  id: string
  type: 'image' | 'file' | 'audio'
  name: string
  url: string
  mimeType: string
  size: number
}

export interface ToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
  result?: unknown
  status: 'pending' | 'running' | 'complete' | 'error'
  startedAt?: string
  completedAt?: string
}

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  status: MessageStatus
  attachments?: Attachment[]
  toolCalls?: ToolCall[]
  tokens?: number
  model?: string
  createdAt: string
  updatedAt: string
}

export interface Conversation {
  id: string
  userId: string
  title: string
  summary?: string
  messageCount: number
  lastMessageAt: string
  createdAt: string
  updatedAt: string
  metadata?: Record<string, unknown>
}

// ─── API Request / Response Types ────────────────────────────────────────────

export interface SendMessageRequest {
  conversationId?: string
  content: string
  attachments?: Omit<Attachment, 'id'>[]
}

export interface SendMessageResponse {
  conversationId: string
  messageId: string
  // Body is SSE stream
}

export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

export interface StreamEvent {
  type: 'meta' | 'content_delta' | 'tool_call' | 'tool_result' | 'done' | 'error'
  // meta — first event, identifies the conversation
  conversationId?: string
  messageId?: string
  // content_delta
  delta?: string
  // tool_call / tool_result
  toolCall?: ToolCall
  // error
  error?: string
  // done
  usage?: TokenUsage
}

export interface ConversationListResponse {
  conversations: Conversation[]
  total: number
  page: number
  pageSize: number
}
