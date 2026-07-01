export const metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold text-jarvis-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-jarvis-text-secondary">
          Manage your account and preferences
        </p>
      </div>
      <div className="rounded-xl border border-jarvis-border bg-jarvis-surface p-8 text-center">
        <p className="text-jarvis-text-secondary">
          Sign in with a real Clerk account to manage your profile.
        </p>
      </div>
    </div>
  )
}
