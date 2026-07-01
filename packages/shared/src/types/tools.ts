// ─── Tool System Types ────────────────────────────────────────────────────────

export type ToolCategory =
  | 'search'
  | 'productivity'
  | 'communication'
  | 'data'
  | 'system'
  | 'integration'
  | 'utility'

export interface ToolParameterSchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object'
  description: string
  enum?: string[]
  items?: ToolParameterSchema
  properties?: Record<string, ToolParameterSchema>
  required?: string[]
  default?: unknown
}

export interface ToolDefinition {
  name: string
  description: string
  category: ToolCategory
  version: string
  enabled: boolean
  parameters: {
    type: 'object'
    properties: Record<string, ToolParameterSchema>
    required?: string[]
  }
}

export interface ToolExecutionContext {
  userId: string
  conversationId: string
  messageId: string
}

export interface ToolResult<T = unknown> {
  success: boolean
  data?: T
  error?: string
  executionTime: number
}

// OpenAI function calling format
export interface OpenAIToolDefinition {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: {
      type: 'object'
      properties: Record<string, unknown>
      required?: string[]
    }
  }
}
