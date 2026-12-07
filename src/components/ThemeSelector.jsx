import { useState, useRef, useEffect } from 'react'
import { FiCheck, FiChevronDown } from 'react-icons/fi'
import { useTheme, THEMES } from '../contexts/ThemeContext'

/* ─────────────────────────────────────────────────────────────
   ThemeSelector
   Dropdown kecil di footer sidebar untuk ganti tema.
   Kalau hanya ada 2 tema (dark/light), tampil sebagai tombol toggle biasa.
   Kalau ada 3+ tema, tampil sebagai dropdown dengan grid pilihan.
   ───────────────────────────────────────────────────────────── */
export default function ThemeSelector() {
  const { themeId, theme, themes, setTheme, toggleTheme, isDark } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // Kalau cuma 2 tema (dark/light), pakai toggle sederhana
  if (themes.length <= 2) {
    return (
      <button
        onClick={toggleTheme}
        className="flex items-center gap-2.5 px-3 py-2 rounded-lg w-full transition-all"
        style={{ fontSize: 13, color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <span style={{ fontSize: 15, flexShrink: 0 }}>{isDark ? '☀️' : '🌙'}</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      </button>
    )
  }

  // 3+ tema: dropdown
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2.5 px-3 py-2 rounded-lg w-full transition-all"
        style={{ fontSize: 13, color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <span style={{ fontSize: 15, flexShrink: 0 }}>{theme.emoji}</span>
        <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {theme.label}
        </span>
        <FiChevronDown size={12} style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {open && (
        <div style={{
          position: 'absolute', bottom: '100%', left: 0, right: 0,
          marginBottom: 6, borderRadius: 12,
          backgroundColor: 'var(--bg-card-alt)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-lg)',
          padding: 8, zIndex: 100,
          animation: 'fadeIn 0.15s ease both',
        }}>
          <p style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', padding: '4px 8px 8px' }}>
            Pilih Tema
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => { setTheme(t.id); setOpen(false) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 9,
                  padding: '8px 10px', borderRadius: 8, width: '100%',
                  border: 'none', cursor: 'pointer', textAlign: 'left',
                  backgroundColor: themeId === t.id ? 'var(--accent-dim)' : 'transparent',
                  color: themeId === t.id ? 'var(--accent)' : 'var(--text-secondary)',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { if (themeId !== t.id) e.currentTarget.style.backgroundColor = 'var(--bg-hover)' }}
                onMouseLeave={e => { if (themeId !== t.id) e.currentTarget.style.backgroundColor = 'transparent' }}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{t.emoji}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{t.label}</div>
                  {t.description && (
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 1 }}>{t.description}</div>
                  )}
                </div>
                {themeId === t.id && <FiCheck size={13} style={{ flexShrink: 0 }} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
