import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: Theme) => void
  initializeTheme: () => void
  toggleTheme: () => void
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'dark',

      setTheme: (theme: Theme) => {
        set({ theme })
        get().applyTheme(theme)
      },

      initializeTheme: () => {
        const { theme } = get()
        get().applyTheme(theme)
      },

      applyTheme: (theme: Theme) => {
        const root = document.documentElement
        root.classList.remove('light', 'dark')

        let resolved: 'light' | 'dark'
        if (theme === 'system') {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
          resolved = prefersDark ? 'dark' : 'light'
          root.classList.add(resolved)
        } else {
          resolved = theme
          root.classList.add(theme)
        }

        set({ resolvedTheme: resolved })
      },

      toggleTheme: () => {
        const { theme } = get()
        const themes: Theme[] = ['light', 'dark', 'system']
        const currentIndex = themes.indexOf(theme)
        const nextTheme = themes[(currentIndex + 1) % themes.length]
        get().setTheme(nextTheme)
      },
    }),
    {
      name: 'imde-theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.initializeTheme()
        }
      },
    }
  )
)

// Listen for system theme changes
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const { theme, applyTheme } = useTheme.getState()
    if (theme === 'system') {
      applyTheme('system')
    }
  })
}