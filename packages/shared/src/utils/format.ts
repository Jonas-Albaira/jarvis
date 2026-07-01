export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + '...'
}

export function formatTokenCount(tokens: number): string {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`
  return String(tokens)
}

export function generateId(prefix?: string): string {
  const id = Math.random().toString(36).slice(2, 11)
  return prefix ? `${prefix}_${id}` : id
}

export function formatRelativeTime(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diff = (now.getTime() - d.getTime()) / 1000

  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return d.toLocaleDateString()
}

export function classifyMessageContent(content: string): {
  hasCode: boolean
  hasMarkdown: boolean
  estimatedReadTime: number
} {
  const hasCode = /```[\s\S]*?```/.test(content)
  const hasMarkdown = /#{1,6}\s|[*_]{1,2}[\s\S]+[*_]{1,2}|\[.+\]\(.+\)/.test(content)
  const wordCount = content.split(/\s+/).length
  const estimatedReadTime = Math.ceil(wordCount / 200)

  return { hasCode, hasMarkdown, estimatedReadTime }
}
