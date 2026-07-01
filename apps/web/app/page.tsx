import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  // When NEXT_PUBLIC_SKIP_AUTH=true, bypass Clerk entirely
  const skipAuth = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true'
  if (!skipAuth) {
    const { auth } = await import('@clerk/nextjs/server')
    const { redirect } = await import('next/navigation')
    const { userId } = await auth()
    if (userId) redirect('/dashboard')
  }

  return <LandingPage />
}

function LandingPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-jarvis-accent/10 blur-[120px]" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 translate-x-1/2 translate-y-1/2 rounded-full bg-jarvis-purple/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-4 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-jarvis-accent/30 bg-jarvis-accent/10 glow-accent">
          <span className="text-4xl font-bold text-gradient">J</span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-5xl font-bold tracking-tight text-jarvis-text-primary sm:text-6xl lg:text-7xl">
            Meet <span className="text-gradient">JARVIS</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg text-jarvis-text-secondary">
            Your intelligent personal AI assistant. Powered by GPT-4o. Built for the way you work.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="rounded-xl bg-jarvis-accent px-8 py-3.5 font-semibold text-jarvis-bg transition-all duration-200 hover:bg-jarvis-accent/90 hover:shadow-glow-accent"
          >
            Open Dashboard
          </Link>
          <Link
            href="/dashboard/chat"
            className="rounded-xl border border-jarvis-border px-8 py-3.5 font-medium text-jarvis-text-secondary transition-all duration-200 hover:border-jarvis-accent/40 hover:text-jarvis-text-primary"
          >
            Start Chatting
          </Link>
        </div>

        <p className="text-sm text-jarvis-text-muted">
          Running in dev mode · Auth bypassed
        </p>
      </div>
    </main>
  )
}
