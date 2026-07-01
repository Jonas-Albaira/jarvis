export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  let firstName = 'there'
  try {
    const { currentUser } = await import('@clerk/nextjs/server')
    const user = await currentUser()
    firstName = user?.firstName ?? 'there'
  } catch {
    // stub key in dev — skip auth
  }

  return (
    <div className="flex flex-col gap-8 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold text-jarvis-text-primary">
          Good {getTimeOfDay()},{' '}
          <span className="text-gradient">{firstName}</span>
        </h1>
        <p className="mt-1 text-sm text-jarvis-text-secondary">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <QuickActionCard
          title="New Conversation"
          description="Start a fresh chat with JARVIS"
          href="/dashboard/chat"
          accent="cyan"
        />
        <QuickActionCard
          title="My Memories"
          description="View and manage stored memories"
          href="/dashboard/memory"
          accent="purple"
        />
        <QuickActionCard
          title="Settings"
          description="Customize your experience"
          href="/dashboard/settings"
          accent="neutral"
        />
      </div>

      <div>
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-jarvis-text-muted">
          Recent Conversations
        </h2>
        <div className="rounded-xl border border-jarvis-border bg-jarvis-surface p-8 text-center">
          <p className="text-jarvis-text-secondary">No conversations yet.</p>
          <p className="mt-1 text-sm text-jarvis-text-muted">
            Start your first conversation with JARVIS above.
          </p>
        </div>
      </div>
    </div>
  )
}

function getTimeOfDay(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

function QuickActionCard({
  title,
  description,
  href,
  accent,
}: {
  title: string
  description: string
  href: string
  accent: 'cyan' | 'purple' | 'neutral'
}) {
  const accentClass = {
    cyan: 'border-jarvis-accent/20 hover:border-jarvis-accent/40 hover:bg-jarvis-accent/5',
    purple: 'border-jarvis-purple/20 hover:border-jarvis-purple/40 hover:bg-jarvis-purple/5',
    neutral: 'border-jarvis-border hover:border-jarvis-border-bright hover:bg-white/[0.02]',
  }[accent]

  return (
    <a
      href={href}
      className={`group flex flex-col gap-2 rounded-xl border bg-jarvis-surface p-5 transition-all duration-200 ${accentClass}`}
    >
      <p className="font-medium text-jarvis-text-primary">{title}</p>
      <p className="text-sm text-jarvis-text-secondary">{description}</p>
    </a>
  )
}
