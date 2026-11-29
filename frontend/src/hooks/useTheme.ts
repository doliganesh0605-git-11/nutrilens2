import { useEffect, useState } from 'react'

const THEME_KEY = 'nutrilens_theme'

export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_KEY) === 'dark'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) root.classList.add('dark')
    else root.classList.remove('dark')
    try {
      window.localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
  }, [dark])

  return { dark, toggleTheme: () => setDark(prev => !prev) }
}
