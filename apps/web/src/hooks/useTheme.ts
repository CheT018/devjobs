import { useEffect, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// El script de index.html lee esta misma clave antes de pintar y respeta prefers-color-scheme: light
// cuando todavía no hay preferencia guardada en localStorage.
const STORAGE_KEY = 'devjobs-theme'
const THEME_COLORS: Record<Theme, string> = { light: '#f4f5f7', dark: '#0c1017' }

const root = document.documentElement

function getTheme(): Theme {
  return root.dataset.theme === 'light' ? 'light' : 'dark'
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })

  return () => observer.disconnect()
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme)

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    root.dataset.theme = next

    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Sin almacenamiento (modo privado estricto), el cambio dura hasta recargar
    }
  }

  return { theme, toggleTheme }
}
