import { useEffect } from 'react'
import type { Theme } from '@/types/entities'

const THEME_KEY = 'makoto-theme'

/** Applies the theme and mirrors it to localStorage, where index.html reads it before first paint. */
export function useTheme(theme: Theme) {
  useEffect(() => {
    const prefersLight = matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      const light = theme === 'light' || (theme === 'system' && prefersLight.matches)
      const root = document.documentElement
      root.dataset.theme = light ? 'light' : 'dark'
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--canvas').trim())
    }
    apply()
    localStorage.setItem(THEME_KEY, theme)
    prefersLight.addEventListener('change', apply)
    return () => prefersLight.removeEventListener('change', apply)
  }, [theme])
}
