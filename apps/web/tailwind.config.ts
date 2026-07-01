import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Core palette
        jarvis: {
          bg: '#05050d',
          'bg-secondary': '#0a0a16',
          surface: '#0f0f1e',
          'surface-2': '#14142a',
          border: '#1e1e3a',
          'border-bright': '#2a2a50',

          // Accent — electric blue/cyan
          accent: '#00d4ff',
          'accent-dim': '#0080cc',
          'accent-glow': 'rgba(0, 212, 255, 0.15)',

          // Secondary accent — purple
          purple: '#7b2fff',
          'purple-dim': '#5a20c0',
          'purple-glow': 'rgba(123, 47, 255, 0.15)',

          // Text
          'text-primary': '#e8eaf0',
          'text-secondary': '#8b8da8',
          'text-muted': '#4a4c68',

          // Status
          success: '#00ff88',
          warning: '#ffb700',
          error: '#ff4455',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-fira-code)', 'Consolas', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'accent-gradient': 'linear-gradient(135deg, #00d4ff 0%, #7b2fff 100%)',
        'surface-gradient': 'linear-gradient(180deg, #0f0f1e 0%, #05050d 100%)',
      },
      boxShadow: {
        'glow-accent': '0 0 20px rgba(0, 212, 255, 0.25), 0 0 60px rgba(0, 212, 255, 0.1)',
        'glow-purple': '0 0 20px rgba(123, 47, 255, 0.25), 0 0 60px rgba(123, 47, 255, 0.1)',
        'glow-sm': '0 0 10px rgba(0, 212, 255, 0.2)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(30, 30, 58, 0.8)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.2s ease-out',
        'shimmer': 'shimmer 1.5s infinite',
        'spin-slow': 'spin 4s linear infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.8', filter: 'brightness(1.2)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

export default config
