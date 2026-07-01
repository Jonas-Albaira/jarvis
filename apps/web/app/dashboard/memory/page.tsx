export const metadata = { title: 'Memory' }

export default function MemoryPage() {
  return (
    <div className="flex flex-col gap-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold text-jarvis-text-primary">Memory</h1>
        <p className="mt-1 text-sm text-jarvis-text-secondary">
          What JARVIS remembers about you
        </p>
      </div>
      <div className="rounded-xl border border-jarvis-border bg-jarvis-surface p-8 text-center">
        <p className="text-jarvis-text-secondary">Memory explorer coming in Phase 2.</p>
      </div>
    </div>
  )
}
