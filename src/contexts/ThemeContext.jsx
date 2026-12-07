import { createContext, useContext, useState, useEffect } from 'react'

/* ─────────────────────────────────────────────────────────────
   DAFTAR TEMA
   Tiap tema punya:
   - id        : string unik, dipakai sebagai data-theme di <html>
   - label     : nama yang ditampilkan ke user
   - emoji     : ikon dekoratif
   - layout    : 'default' | nama layout khusus (nanti ditambah satu per satu)
   - dark      : apakah tema ini gelap (untuk toggle icon matahari/bulan)
   ───────────────────────────────────────────────────────────── */
export const THEMES = [
  {
    id: 'dark',
    label: 'Dark',
    emoji: '🌙',
    layout: 'default',
    dark: true,
    description: 'Tema gelap bawaan',
  },
  {
    id: 'light',
    label: 'Light',
    emoji: '☀️',
    layout: 'default',
    dark: false,
    description: 'Tema terang bawaan',
  },
  // ── Tema baru ditambahkan di sini nanti ──
  // {
  //   id: 'gaming',
  //   label: 'Gaming',
  //   emoji: '🎮',
  //   layout: 'gaming',
  //   dark: true,
  //   description: 'Neon & glow',
  // },
]

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    return localStorage.getItem('sk-theme') || 'dark'
  })

  const currentTheme = THEMES.find(t => t.id === themeId) || THEMES[0]

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId)
    localStorage.setItem('sk-theme', themeId)
  }, [themeId])

  const setTheme = (id) => {
    if (THEMES.find(t => t.id === id)) setThemeId(id)
  }

  // Backward compat: toggleTheme untuk komponen lama yang masih pakai dark/light saja
  const toggleTheme = () => {
    setThemeId(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{
      themeId,
      theme: currentTheme,
      themes: THEMES,
      setTheme,
      toggleTheme,
      isDark: currentTheme.dark,
      layout: currentTheme.layout,
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
