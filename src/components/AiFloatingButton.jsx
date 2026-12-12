/**
 * AiFloatingButton.jsx
 * Floating robot button yang muncul di semua halaman kalau ada sesi AI aktif.
 * Klik → navigasi kembali ke sesi yang sedang berjalan.
 */
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { loadActiveSession, hasActiveSession } from '../utils/aiSessions'

const SESSION_KEY = 'ai_minimized_session'

// ── Legacy helpers (backward compat) ─────────────────────────────────────────
export function saveMinimizedSession(mode, messages, sessionTime, sessionCount) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      mode, messages, sessionTime, sessionCount, savedAt: Date.now(),
    }))
  } catch {}
}

export function loadMinimizedSession() {
  // Coba key baru dulu, fallback ke legacy
  const active = loadActiveSession()
  if (active) return active
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (Date.now() - data.savedAt > 24 * 60 * 60 * 1000) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return data
  } catch { return null }
}

export function clearMinimizedSession() {
  localStorage.removeItem(SESSION_KEY)
  // Clear baru juga
  localStorage.removeItem('ai_active_session_v1')
}

// ── Floating Button Component ─────────────────────────────────────────────────
export default function AiFloatingButton() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [session, setSession] = useState(null)
  const [pulse, setPulse]     = useState(false)

  // Cek apakah ada sesi tersimpan
  useEffect(() => {
    function checkSession() {
      const s = loadMinimizedSession()
      setSession(s)
    }
    checkSession()
    // Poll setiap 2 detik untuk detect perubahan dari tab/halaman lain
    const interval = setInterval(checkSession, 2000)
    return () => clearInterval(interval)
  }, [location.pathname])

  // Pulse animation setiap 5 detik sebagai reminder
  useEffect(() => {
    if (!session) return
    const interval = setInterval(() => {
      setPulse(true)
      setTimeout(() => setPulse(false), 600)
    }, 5000)
    return () => clearInterval(interval)
  }, [session])

  // Jangan tampil kalau sedang di halaman AI chat
  if (location.pathname.startsWith('/ai/')) return null
  if (!session) return null

  const meta = session.mode === 'literasi'
    ? { icon: '📚', color: '#BC8CFF', label: 'Literasi' }
    : { icon: '🎓', color: '#58A6FF', label: 'Akademik' }

  const msgCount = (session.messages || []).filter(m => m.role === 'user').length
  const mins = Math.floor((session.sessionTime || 0) / 60)
  const secs = (session.sessionTime || 0) % 60

  return (
    <div
      onClick={() => navigate(`/ai/${session.mode}`)}
      title={`Lanjutkan sesi ${meta.label} — ${msgCount} pertanyaan`}
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        userSelect: 'none',
      }}
    >
      {/* Badge info kecil */}
      <div style={{
        backgroundColor: '#161B22',
        border: `1px solid ${meta.color}40`,
        borderRadius: 6,
        padding: '3px 8px',
        fontSize: 10,
        fontFamily: 'JetBrains Mono, monospace',
        color: '#8B949E',
        whiteSpace: 'nowrap',
        boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
      }}>
        {msgCount}p · {mins}:{String(secs).padStart(2,'0')}
      </div>

      {/* Robot button */}
      <div style={{
        width: 52,
        height: 52,
        borderRadius: 14,
        backgroundColor: '#161B22',
        border: `2px solid ${meta.color}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 24,
        boxShadow: `0 4px 20px ${meta.color}40, 0 2px 8px rgba(0,0,0,0.5)`,
        transition: 'transform 0.15s, box-shadow 0.15s',
        transform: pulse ? 'scale(1.12)' : 'scale(1)',
        animation: pulse ? 'none' : undefined,
      }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.boxShadow = `0 6px 24px ${meta.color}60, 0 2px 8px rgba(0,0,0,0.5)` }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = `0 4px 20px ${meta.color}40, 0 2px 8px rgba(0,0,0,0.5)` }}
      >
        🤖
      </div>

      {/* Dot aktif */}
      <div style={{
        position: 'absolute',
        top: 28,
        right: 2,
        width: 10,
        height: 10,
        borderRadius: '50%',
        backgroundColor: '#3FB950',
        border: '2px solid #0D1117',
        animation: 'ping 2s infinite',
      }} />
    </div>
  )
}
