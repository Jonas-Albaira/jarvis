// ─── Agent Architecture Types ─────────────────────────────────────────────────

export type AgentStatus = 'idle' | 'planning' | 'executing' | 'reflecting' | 'complete' | 'error'

export interface AgentStep {
  id: string
  type: 'thought' | 'action' | 'observation' | 'reflection'
  content: string
  toolName?: string
  toolInput?: Record<string, unknown>
  toolOutput?: unknown
  timestamp: string
}

export interface AgentPlan {
  goal: string
  steps: string[]
  estimatedSteps: number
}

export interface AgentRun {
  id: string
  userId: string
  conversationId: string
  goal: string
  status: AgentStatus
  plan?: AgentPlan
  steps: AgentStep[]
  result?: string
  error?: string
  startedAt: string
  completedAt?: string
  totalTokens: number
}

export interface AgentStreamEvent {
  type: 'plan' | 'thought' | 'action' | 'observation' | 'reflection' | 'result' | 'error'
  agentRunId: string
  content: string
  step?: AgentStep
  plan?: AgentPlan
}
