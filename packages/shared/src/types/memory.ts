// ─── Memory System Types ──────────────────────────────────────────────────────

export type MemoryType =
  | 'preference'   // User preferences and settings
  | 'fact'         // Facts about the user or their life
  | 'project'      // Ongoing projects
  | 'note'         // User-created notes
  | 'summary'      // Auto-generated conversation summaries
  | 'skill'        // Things the user knows or wants to learn

export interface MemoryItem {
  id: string
  userId: string
  type: MemoryType
  content: string
  importance: number   // 0–1 float, used to rank memory retrieval
  tags: string[]
  sourceConversationId?: string
  embedding?: number[] // pgvector embedding
  createdAt: string
  updatedAt: string
  expiresAt?: string
}

export interface MemorySearchResult {
  item: MemoryItem
  similarity: number
}

export interface MemorySearchRequest {
  query: string
  userId: string
  type?: MemoryType
  limit?: number
  minSimilarity?: number
}

export interface MemoryUpsertRequest {
  type: MemoryType
  content: string
  importance?: number
  tags?: string[]
  sourceConversationId?: string
  expiresAt?: string
}
