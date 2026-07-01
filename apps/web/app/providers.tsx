'use client'

import { ClerkProvider } from '@clerk/nextjs'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorBackground: '#0a0a16',
          colorInputBackground: '#0f0f1e',
          colorPrimary: '#00d4ff',
          colorText: '#e8eaf0',
          colorTextSecondary: '#8b8da8',
          borderRadius: '0.5rem',
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        elements: {
          card: 'shadow-none',
          formButtonPrimary: 'bg-jarvis-accent text-jarvis-bg hover:bg-jarvis-accent/90 font-medium',
        },
      }}
    >
      {children}
    </ClerkProvider>
  )
}
