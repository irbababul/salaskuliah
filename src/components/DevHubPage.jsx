import { useState } from 'react'

/**
 * DevHubPage â€” wrapper reusable untuk semua halaman selain Dashboard.
 * Memberikan header bergaya GitHub (repo path + stat badge) + konten.
 *
 * Props:
 *   repo      string   â€” nama "repo" misal "materi-kuliah"
 *   icon      ReactNode
 *   iconColor string
 *   badge     string   â€” teks badge kanan (misal "39 files")
 *   badgeColor 'default'|'amber'|'green'|'purple'|'rose'
 *   description string
 *   actions   ReactNode â€” tombol di kanan header
 *   terminal  string|null â€” satu baris terminal output di bawah repo path
 *   children  ReactNode
 */
export default function DevHubPage({
  repo, icon, iconColor = '#58a6ff', badge, badgeColor = 'default',
  description, actions, terminal, children,
}) {
  const badgeStyles = {
    default: { bg: '#161b22', color: '#8b949e', border: '1px solid #30363d' },
    amber:   { bg: 'rgba(251,191,36,0.15)',   color: '#d29922', border: '1px solid rgba(251,191,36,0.3)' },
    green:   { bg: 'rgba(52,211,153,0.12)',   color: '#3fb950', border: '1px solid rgba(52,211,153,0.25)' },
    purple:  { bg: 'rgba(167,139,250,0.12)',  color: '#bc8cff', border: '1px solid rgba(167,139,250,0.25)' },
    rose:    { bg: 'rgba(248,113,113,0.12)',  color: '#f85149', border: '1px solid rgba(248,113,113,0.25)' },
    blue:    { bg: 'rgba(79,142,247,0.12)',   color: '#58a6ff', border: '1px solid rgba(79,142,247,0.25)' },
  }
  const bs = badgeStyles[badgeColor] || badgeStyles.default

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* â”€â”€ Repo header â”€â”€ */}
      <div style={{ paddingBottom: 20, borderBottom: '1px solid #30363d' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* Repo path */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {icon && (
                <span style={{ color: iconColor, display: 'flex', alignItems: 'center' }}>{icon}</span>
              )}
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 'clamp(14px, 3vw, 18px)', fontWeight: 700, color: '#58a6ff' }}>
                {repo}
              </span>
              {badge && (
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 600,
                  padding: '2px 8px', borderRadius: 99, ...bs,
                }}>{badge}</span>
              )}
            </div>
            {description && (
              <p style={{ fontSize: 13, color: '#8b949e', lineHeight: 1.6, maxWidth: 560 }}>{description}</p>
            )}
            {terminal && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '3px 10px', borderRadius: 5,
                backgroundColor: '#161b22', border: '1px solid #30363d',
                fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8b949e',
              }}>
                <span style={{ color: '#3fb950' }}>$</span>
                <span style={{ color: '#e6edf3' }}>{terminal}</span>
              </div>
            )}
          </div>
          {actions && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {actions}
            </div>
          )}
        </div>
      </div>

      {/* â”€â”€ Content â”€â”€ */}
      {children}
    </div>
  )
}

/* â”€â”€ Dev-hub styled card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export function DevCard({ children, style = {}, hover = true, padding = '16px' }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => hover && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 6, padding,
        backgroundColor: hovered ? '#191f27' : '#161b22',
        border: `1px solid ${hovered ? '#58a6ff' : '#30363d'}`,
        transition: 'border-color 0.15s, background-color 0.15s',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/* â”€â”€ Section label â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export function DevSectionLabel({ children, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e' }}>
        {children}
      </span>
      {right}
    </div>
  )
}

/* â”€â”€ Status badge â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export function DevBadge({ children, color = 'default' }) {
  const styles = {
    default: { bg: '#161b22',               color: '#8b949e', border: '#30363d' },
    green:   { bg: 'rgba(63,185,80,0.12)',  color: '#3fb950', border: 'rgba(63,185,80,0.25)' },
    amber:   { bg: 'rgba(210,153,34,0.15)', color: '#d29922', border: 'rgba(210,153,34,0.3)' },
    rose:    { bg: 'rgba(248,81,73,0.12)',  color: '#f85149', border: 'rgba(248,81,73,0.25)' },
    blue:    { bg: 'rgba(88,166,255,0.12)', color: '#58a6ff', border: 'rgba(88,166,255,0.25)' },
    purple:  { bg: 'rgba(188,140,255,0.12)',color: '#bc8cff', border: 'rgba(188,140,255,0.25)' },
  }
  const s = styles[color] || styles.default
  return (
    <span style={{
      fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 600,
      padding: '1px 7px', borderRadius: 99,
      backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>{children}</span>
  )
}


