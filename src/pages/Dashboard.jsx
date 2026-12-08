import { useMemo, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Flame, AlertCircle, CircleDot, BookOpen,
  BookOpenCheck, ArrowRight, Activity,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useApi } from '../hooks/useApi'
import { api } from '../utils/api'

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   TYPEWRITER
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const TW_COMMANDS = [
  'git status --branch semester-8',
  'syncing 39 materi_kuliah... [DONE]',
  'checking 10 active_tasks... 3 urgent!',
  'reading-tracker --streak 12d',
]

function Typewriter() {
  const ref = useRef(null)
  useEffect(() => {
    let idx = 0, char = 0, del = false, t
    const tick = () => {
      const cur = TW_COMMANDS[idx]
      if (!del) {
        if (ref.current) ref.current.textContent = cur.slice(0, char + 1)
        char++
        if (char === cur.length) { del = true; t = setTimeout(tick, 2000); return }
      } else {
        if (ref.current) ref.current.textContent = cur.slice(0, char - 1)
        char--
        if (char === 0) { del = false; idx = (idx + 1) % TW_COMMANDS.length }
      }
      t = setTimeout(tick, del ? 28 : 55)
    }
    t = setTimeout(tick, 400)
    return () => clearTimeout(t)
  }, [])
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '4px 12px', borderRadius: 6,
      backgroundColor: '#0f1f35', border: '1px solid rgba(255,255,255,0.08)',
      fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#4f8ef7',
    }}>
      <span style={{ color: '#34d399' }}>â¯</span>
      <span ref={ref} style={{ color: '#c8d8f0' }} />
      <span style={{ animation: 'cursorBlink 1s infinite', display: 'inline-block', width: 7, height: 14, backgroundColor: '#34d399', verticalAlign: 'middle' }} />
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   HEATMAP
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const HEAT_LEVELS = ['#0F1B2A', '#0E4429', '#006D32', '#26A641', '#39D353']
const HEAT_BORDER = ['1px solid #21262D', 'none', 'none', 'none', 'none']

function Heatmap({ weeks = 26 }) {
  const cells = useMemo(() => Array.from({ length: weeks * 7 }, () => {
    const r = Math.random()
    return r > 0.8 ? 4 : r > 0.6 ? 3 : r > 0.4 ? 2 : r > 0.22 ? 1 : 0
  }), [weeks])

  return (
    <div style={{
      padding: '16px 20px', borderRadius: 6,
      backgroundColor: '#0f1f35', border: '1px solid rgba(255,255,255,0.08)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Flame size={16} style={{ color: '#34d399' }} />
          <span style={{ fontSize: 14, fontWeight: 600, color: '#c8d8f0' }}>
            <span style={{ color: '#34d399' }}>148</span> aktivitas belajar &amp; membaca dalam 4 bulan terakhir
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#5a7a9e' }}>
          <span>Less</span>
          {HEAT_LEVELS.map((c, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: c, border: HEAT_BORDER[i] }} />
          ))}
          <span>More</span>
        </div>
      </div>
      {/* Grid */}
      <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 4 }}>
        {Array.from({ length: weeks }, (_, w) => (
          <div key={w} style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
            {Array.from({ length: 7 }, (_, d) => {
              const lvl = cells[w * 7 + d]
              return (
                <div key={d} title={`${lvl * 2} aktivitas`} style={{
                  width: 12, height: 12, borderRadius: 2,
                  backgroundColor: HEAT_LEVELS[lvl],
                  border: HEAT_BORDER[lvl],
                  cursor: 'default',
                }} />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   REPO CARD (Pinned Modules)
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function RepoCard({ to, icon: Icon, iconColor = '#5a7a9e', name, badge, badgeStyle, description, dotColor, tag1, tag2 }) {
  const [hovered, setHovered] = useState(false)
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          padding: 16, borderRadius: 6, height: '100%',
          backgroundColor: hovered ? '#131e30' : '#0f1f35',
          border: `1px solid ${hovered ? '#4f8ef7' : 'rgba(255,255,255,0.08)'}`,
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          cursor: 'pointer', transition: 'border-color 0.15s, background-color 0.15s',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 14, fontWeight: 600, color: '#4f8ef7' }}>
              {Icon && <Icon size={16} style={{ color: iconColor }} />}
              {name}
            </span>
            <span style={{
              padding: '1px 8px', borderRadius: 99, fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
              ...badgeStyle,
            }}>{badge}</span>
          </div>
          <p style={{ fontSize: 12, color: '#5a7a9e', lineHeight: 1.6 }}>{description}</p>
        </div>
        <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(48,54,61,0.6)', display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#5a7a9e' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: dotColor }} />
            {tag1}
          </span>
          <span>{tag2}</span>
        </div>
      </div>
    </Link>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   DEADLINE ITEM
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function DeadlineItem({ item, isLast }) {
  const [closed, setClosed] = useState(false)
  const daysLeft = item.due_date ? Math.ceil((new Date(item.due_date) - Date.now()) / 86400000) : null
  const urgent = daysLeft !== null && daysLeft <= 1
  const warn = daysLeft !== null && daysLeft <= 3

  if (closed) return (
    <div style={{ padding: '14px', opacity: 0.4, borderBottom: isLast ? 'none' : '1px solid #30363d', display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#a78bfa' }}>âœ“ Closed</span>
      <span style={{ fontSize: 13, color: '#5a7a9e', textDecoration: 'line-through' }}>{item.title}</span>
    </div>
  )

  return (
    <div style={{
      padding: '14px', borderBottom: isLast ? 'none' : '1px solid #30363d',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12,
      transition: 'background-color 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(28,33,40,0.6)'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 0 }}>
        {urgent
          ? <AlertCircle size={16} style={{ color: '#f87171', flexShrink: 0, marginTop: 2 }} />
          : <CircleDot size={16} style={{ color: warn ? '#fbbf24' : '#5a7a9e', flexShrink: 0, marginTop: 2 }} />
        }
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#c8d8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6 }}>
            {item.title}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {daysLeft !== null && (
              <span style={{
                padding: '2px 6px', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
                backgroundColor: urgent ? 'rgba(248,81,73,0.15)' : warn ? 'rgba(210,153,34,0.15)' : 'rgba(48,54,61,0.5)',
                color: urgent ? '#f87171' : warn ? '#fbbf24' : '#5a7a9e',
                border: `1px solid ${urgent ? 'rgba(248,81,73,0.3)' : warn ? 'rgba(210,153,34,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}>
                {daysLeft <= 0 ? 'hari ini!' : daysLeft === 1 ? 'besok, 23:59' : `${daysLeft} hari lagi`}
              </span>
            )}
            {item.course_name && (
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#5a7a9e' }}>
                #{item.course_name.replace(/\s+/g, '-').slice(0, 12)}
              </span>
            )}
          </div>
        </div>
      </div>
      <button onClick={() => setClosed(true)} style={{
        padding: '4px 8px', borderRadius: 4, border: '1px solid #30363d',
        backgroundColor: 'transparent', color: '#5a7a9e',
        fontFamily: 'JetBrains Mono, monospace', fontSize: 11, cursor: 'pointer',
        flexShrink: 0, transition: 'all 0.15s',
      }}
        onMouseEnter={e => { e.currentTarget.style.color = '#34d399'; e.currentTarget.style.borderColor = '#34d399' }}
        onMouseLeave={e => { e.currentTarget.style.color = '#5a7a9e'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
      >Close</button>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   TERMINAL WIDGET
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const CODE_SNIPPETS = [
  `await study.loadMateri({ semester: 8, total: 39 });\nawait tasks.prioritize({ deadline: "< 7d" });\nconsole.log("Target: Cumlaude 2026 ðŸŽ“");`,
  `const progress = readingTracker.getStats();\nif (progress.pagesToday >= 20) streak.increment();\nreturn { status: "ON_TRACK", focus: "100%" };`,
]

function TerminalWidget({ schedule }) {
  const codeRef = useRef(null)
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long' })
  const todaySlots = (schedule || []).slice(0, 2)

  useEffect(() => {
    let si = 0, sc = 0, t
    const run = () => {
      const snip = CODE_SNIPPETS[si]
      if (codeRef.current) codeRef.current.textContent = snip.slice(0, sc + 1) + 'â–‹'
      sc++
      if (sc > snip.length) {
        if (codeRef.current) codeRef.current.textContent = snip
        t = setTimeout(() => { sc = 0; si = (si + 1) % CODE_SNIPPETS.length; run() }, 3800)
        return
      }
      t = setTimeout(run, 40)
    }
    run()
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      borderRadius: 6, border: '1px solid #30363d',
      backgroundColor: '#090d13', overflow: 'hidden',
      fontFamily: 'JetBrains Mono, monospace', fontSize: 12,
    }}>
      {/* Terminal header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 14px', backgroundColor: '#0f1f35', borderBottom: '1px solid #30363d',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'rgba(248,81,73,0.8)' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'rgba(210,153,34,0.8)' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'rgba(63,185,80,0.8)' }} />
          <span style={{ marginLeft: 8, fontSize: 11, color: '#5a7a9e' }}>salas@academic-hub:~</span>
        </div>
        <span style={{ fontSize: 10, color: '#34d399' }}>bash â€¢ live</span>
      </div>

      {/* Terminal body */}
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* jadwal */}
        <div>
          <p style={{ fontSize: 11, color: '#5a7a9e', marginBottom: 6 }}>
            <span style={{ color: '#34d399' }}>$</span> ./jadwal --today ({today})
          </p>
          <div style={{ paddingLeft: 8, borderLeft: '1px solid #30363d', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {todaySlots.length > 0 ? todaySlots.map((s, i) => (
              <p key={i} style={{ fontSize: 11 }}>
                <span style={{ color: '#4f8ef7' }}>{s.start_time || s.time || '??:??'}</span>
                {' '}<span style={{ color: '#c8d8f0' }}>{s.course_name || s.name}</span>
                {s.room && <span style={{ color: '#5a7a9e' }}> [{s.room}]</span>}
              </p>
            )) : (
              <>
                <p style={{ fontSize: 11 }}><span style={{ color: '#4f8ef7' }}>08:00</span> <span style={{ color: '#c8d8f0' }}>Pemrograman Web Lanjut</span> <span style={{ color: '#5a7a9e' }}>[Lab 3]</span></p>
                <p style={{ fontSize: 11 }}><span style={{ color: '#4f8ef7' }}>13:00</span> <span style={{ color: '#c8d8f0' }}>Sistem Terdistribusi</span> <span style={{ color: '#5a7a9e' }}>[R.402]</span></p>
              </>
            )}
          </div>
        </div>

        {/* live code */}
        <div style={{ paddingTop: 10, borderTop: '1px solid rgba(48,54,61,0.7)' }}>
          <p style={{ fontSize: 11, color: '#5a7a9e', marginBottom: 4 }}>
            <span style={{ color: '#a78bfa' }}>const</span> <span style={{ color: '#4f8ef7' }}>focusMode</span> = <span style={{ color: '#fbbf24' }}>async</span> () =&gt; {'{'}
          </p>
          <pre ref={codeRef} style={{ fontSize: 11, color: 'rgba(63,185,80,0.9)', paddingLeft: 12, overflowX: 'auto', lineHeight: 1.6, minHeight: 54 }} />
          <p style={{ fontSize: 11, color: '#5a7a9e' }}>{'}'}</p>
        </div>
      </div>
    </div>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   READING TRACKER BAR
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function ReadingBar({ books }) {
  const [hovered, setHovered] = useState(false)
  const active = (books || []).find(b => b.status === 'reading') || (books || [])[0]
  const pct = active?.total_pages ? Math.round((active.current_page / active.total_pages) * 100) : 49

  return (
    <Link to="/reading/books" style={{ textDecoration: 'none' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          padding: 16, borderRadius: 6,
          backgroundColor: hovered ? '#131e30' : '#0f1f35',
          border: `1px solid ${hovered ? '#4f8ef7' : 'rgba(255,255,255,0.08)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
          cursor: 'pointer', transition: 'all 0.15s',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 6, flexShrink: 0,
            backgroundColor: 'rgba(63,185,80,0.15)', border: '1px solid rgba(63,185,80,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399',
          }}>
            <BookOpenCheck size={16} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#c8d8f0' }}>reading-tracker</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#34d399' }}>{pct}% ({active?.current_page || 214}/{active?.total_pages || 432} hal)</span>
            </div>
            <p style={{ fontSize: 12, color: '#5a7a9e', marginTop: 2 }}>{active?.title || 'Clean Architecture â€” Robert C. Martin'}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 112, height: 8, borderRadius: 99, backgroundColor: '#070d18', border: '1px solid #30363d', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#34d399', borderRadius: 99 }} />
          </div>
          <ArrowRight size={16} style={{ color: '#5a7a9e', flexShrink: 0 }} />
        </div>
      </div>
    </Link>
  )
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN DASHBOARD
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
export default function Dashboard() {
  const { isAdmin } = useAuth()
  const { data: dashData, loading, error } = useApi(() => api.getDashboard(), [], [])

  const stats = dashData?.stats || {}
  const announcements = dashData?.announcements || []
  const upcoming = dashData?.upcoming_deadlines || []

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* â”€â”€ Announcements â”€â”€ */}
      {announcements.map(ann => (
        <div key={ann.id} style={{
          display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 6,
          backgroundColor: ann.priority === 'urgent' ? 'rgba(248,81,73,0.08)' : 'rgba(210,153,34,0.08)',
          border: `1px solid ${ann.priority === 'urgent' ? 'rgba(248,81,73,0.3)' : 'rgba(210,153,34,0.3)'}`,
        }}>
          <AlertCircle size={15} style={{ color: ann.priority === 'urgent' ? '#f87171' : '#fbbf24', flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: ann.priority === 'urgent' ? '#f87171' : '#fbbf24' }}>{ann.title}</p>
            <p style={{ fontSize: 12, color: '#5a7a9e', marginTop: 2 }}>{ann.content}</p>
          </div>
        </div>
      ))}

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 6, backgroundColor: 'rgba(210,153,34,0.08)', border: '1px solid rgba(210,153,34,0.3)', fontSize: 12.5, color: '#fbbf24', fontFamily: 'JetBrains Mono, monospace' }}>
          âš  Gagal memuat data dari backend: {error}
        </div>
      )}

      {/* â”€â”€ Welcome header â”€â”€ */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16, paddingBottom: 20, borderBottom: '1px solid #30363d',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>
              Selamat Datang, Salas ðŸ‘‹
            </h1>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 8px',
              borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
              backgroundColor: 'rgba(63,185,80,0.1)', border: '1px solid rgba(63,185,80,0.3)', color: '#34d399',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#34d399', animation: 'ping 1.5s infinite' }} />
              SYSTEM READY
            </span>
          </div>
          <Typewriter />
        </div>

        {/* Stats pills */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(5,1fr)',
          borderRadius: 6, border: '1px solid #30363d',
          backgroundColor: '#0f1f35', overflow: 'hidden', flexShrink: 0,
        }}>
          {[
            { val: stats.semesters || 8,  label: 'Sem',    color: '#c8d8f0' },
            { val: stats.materials || 39, label: 'Materi', color: '#4f8ef7' },
            { val: stats.assignments||10, label: 'Tugas',  color: '#fbbf24' },
            { val: stats.notes || 5,      label: 'Catat',  color: '#34d399' },
            { val: stats.literature || 1, label: 'Lit',    color: '#a78bfa' },
          ].map(({ val, label, color }, i) => (
            <div key={i} style={{
              padding: '8px 14px', textAlign: 'center',
              borderLeft: i === 0 ? 'none' : '1px solid #30363d',
            }}>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, fontWeight: 700, color, lineHeight: 1 }}>{val}</p>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#5a7a9e', textTransform: 'uppercase', marginTop: 3 }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* â”€â”€ Heatmap â”€â”€ */}
      <Heatmap weeks={26} />

      {/* â”€â”€ Main 2-col workspace â”€â”€ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>

        {/* LEFT: Pinned Modules */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#5a7a9e' }}>
              Pinned Modules / Menu Utama
            </h2>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#5a7a9e' }}>4 repositories</span>
          </div>

          {/* Repo grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <RepoCard
              to="/materi"
              icon={BookOpen} iconColor="#5a7a9e"
              name="materi-kuliah"
              badge={`${stats.materials || 39} items`}
              badgeStyle={{ border: '1px solid #30363d', color: '#5a7a9e' }}
              description="Bahan perkuliahan, slide dosen, modul praktikum, dan arsip PDF semester 1â€“8."
              dotColor="#4f8ef7" tag1="PDF / Markdown" tag2="Updated 2d ago"
            />
            <RepoCard
              to="/tugas"
              icon={({ size, style }) => (
                <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={style}>
                  <path d="M7.177 3.073L9.573.677A1 1 0 0 1 11 .677L14.323 4a1 1 0 0 1 0 1.414l-2.396 2.396A1 1 0 0 1 10.5 8H6.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 .677-.427z" fill="currentColor" opacity="0.5"/>
                  <circle cx="8" cy="8" r="6" stroke="#fbbf24" strokeWidth="1.5" fill="none"/>
                  <circle cx="8" cy="8" r="2" fill="#fbbf24"/>
                </svg>
              )} iconColor="#fbbf24"
              name="daftar-tugas"
              badge={`${stats.assignments || 10} open`}
              badgeStyle={{ backgroundColor: 'rgba(210,153,34,0.15)', color: '#fbbf24', border: '1px solid rgba(210,153,34,0.3)' }}
              description="Pelacakan tugas kuliah, proyek kelompok, dan status pengumpulan mingguan."
              dotColor="#fbbf24" tag1="3 Urgent" tag2="Due soon"
            />
            <RepoCard
              to="/catatan"
              icon={FileCode2Icon} iconColor="#34d399"
              name="catatan-akademik"
              badge={`${stats.notes || 5} items`}
              badgeStyle={{ border: '1px solid #30363d', color: '#5a7a9e' }}
              description="Ringkasan materi, snippet kode penting, dan catatan cepat saat di kelas."
              dotColor="#34d399" tag1="Notes" tag2="Synced"
            />
            <RepoCard
              to="/literasi"
              icon={LibraryIcon} iconColor="#a78bfa"
              name="literasi-jurnal"
              badge={`${stats.literature || 1} item`}
              badgeStyle={{ border: '1px solid #30363d', color: '#5a7a9e' }}
              description="Repositori jurnal ilmiah, paper referensi, dan sitasi penelitian tugas akhir."
              dotColor="#a78bfa" tag1="BibTeX" tag2="Indexed"
            />
          </div>

          {/* Reading tracker bar */}
          <ReadingBar books={dashData?.reading_books} />
        </div>

        {/* RIGHT: Deadline + Terminal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Deadline header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#5a7a9e' }}>
              Deadline â€¢ 7 Hari ke Depan
            </h2>
            <Link to="/tugas" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#4f8ef7', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
            >Lihat semua â†’</Link>
          </div>

          {/* Deadline list */}
          <div style={{ borderRadius: 6, border: '1px solid #30363d', backgroundColor: '#0f1f35', overflow: 'hidden' }}>
            {loading ? (
              <p style={{ padding: 16, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#5a7a9e', textAlign: 'center' }}>Memuat...</p>
            ) : upcoming.length === 0 ? (
              <p style={{ padding: 16, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#5a7a9e', textAlign: 'center' }}>Tidak ada deadline dalam 7 hari.</p>
            ) : (
              upcoming.slice(0, 4).map((a, i) => (
                <DeadlineItem key={a.id} item={a} isLast={i === Math.min(upcoming.length, 4) - 1} />
              ))
            )}
          </div>

          {/* Terminal */}
          <TerminalWidget schedule={dashData?.today_schedule} />
        </div>
      </div>

    </div>
  )
}

/* â”€â”€ Inline icon helpers (avoid extra imports) â”€â”€ */
function FileCode2Icon({ size, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
      <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
      <path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>
    </svg>
  )
}
function LibraryIcon({ size, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>
    </svg>
  )
}

