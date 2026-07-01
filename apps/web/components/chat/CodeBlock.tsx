'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CodeBlockProps {
  children?: React.ReactNode
  className?: string
  inline?: boolean
  node?: unknown
}

export function CodeBlock({ children, className, inline }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  // Inline code — render without the full block treatment
  if (inline) {
    return (
      <code className="rounded bg-jarvis-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-jarvis-accent">
        {children}
      </code>
    )
  }

  // Extract language from className set by rehype-highlight (e.g. "language-typescript")
  const language = className?.replace('language-', '') ?? 'plaintext'

  const codeText = extractText(children)

  const copy = async () => {
    await navigator.clipboard.writeText(codeText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="group my-3 overflow-hidden rounded-xl border border-jarvis-border bg-jarvis-surface">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-jarvis-border bg-jarvis-surface-2 px-4 py-2">
        <span className="font-mono text-xs text-jarvis-text-muted">{language}</span>
        <button
          onClick={copy}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition-all duration-150',
            copied
              ? 'bg-jarvis-success/15 text-jarvis-success'
              : 'text-jarvis-text-muted hover:bg-white/[0.05] hover:text-jarvis-text-secondary'
          )}
        >
          {copied ? (
            <>
              <Check size={12} />
              Copied
            </>
          ) : (
            <>
              <Copy size={12} />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code content — rehype-highlight adds hljs classes here */}
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
        <code className={className}>{children}</code>
      </pre>
    </div>
  )
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (node && typeof node === 'object' && 'props' in (node as React.ReactElement)) {
    return extractText((node as React.ReactElement).props.children as React.ReactNode)
  }
  return ''
}
