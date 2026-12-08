import { useMemo, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiAlertCircle, FiX, FiBook, FiFileText, FiEdit3, FiBookOpen, FiTrendingUp } from 'react-icons/fi'
import { formatDate } from '../utils/helpers'
import { useAuth } from '../contexts/AuthContext'
import { AdminAddButton } from '../components/AdminToolbar'
import { useApi } from '../hooks/useApi'
import { api } from '../utils/api'

/* ─── Typing animation ──────────────────────────────────────── */
function TypingText({ texts, speed = 60, pause = 2000 }) {
  const ref = useRef(null)
  useEffect(() => {
    let i = 0, t = 0, deleting = false, timeout
    const tick = () => {
      const current = texts[t]
      if (!deleting) {
        if (ref.current) ref.current.textContent = current.slice(0, i + 1)
        i++
        if (i === current.length) { deleting = true; timeout = setTimeout(tick, pause); return }
      } else {
        if (ref.current) ref.current.textContent = current.slice(0, i - 1)
        i--
        if (i === 0) { deleting = false; t = (t + 1) % texts.length }
      }
      timeout = setTimeout(tick, deleting ? speed / 2 : speed)
    }
    timeout = setTimeout(tick, speed)
    return () => clearTimeout(timeout)
  }, [])
  return (
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--accent)' }}>
      ❯ <span ref={ref} /><span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
    </span>
  )
}

/* ─── Activity Heatmap ──────────────────────────────────────── */
function Heatmap({ weeks = 18 }) {
  const cells = useMemo(() => {
    // Generate mock heatmap — nanti bisa diganti data real
    return Array.from({ length: weeks * 7 }, (_, i) => {
      const r = Math.random()
      return r < 0.45 ? 0 : r < 0.65 ? 1 : r < 0.80 ? 2 : r < 0.92 ? 3 : 4
    })
  }, [weeks])

  const levels = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>148</span> aktivitas belajar &amp; membaca dalam 4 bulan terakhir
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
          Less
          {levels.map((c, i) => (
            <div key={i} style={{ width: 11, height: 11, borderRadius: 2, backgroundColor: c, border: i === 0 ? '1px solid var(--border)' : 'none' }} />
          ))}
          More
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks}, 1fr)`, gap: 2, overflowX: 'auto' }}>
        {Array.from({ length: weeks }, (_, w) => (
          <div key={w} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Array.from({ length: 7 }, (_, d) => {
              const idx = w * 7 + d
              const level = cells[idx] ?? 0
              return (
                <div key={d} title={`Level ${level}`} style={{
                  width: '100%', aspectRatio: '1', borderRadius: 2,
                  backgroundColor: levels[level],
                  border: level === 0 ? '1px solid var(--border)' : 'none',
                  cursor: 'default',
                  transition: 'opacity 0.1s',
                }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.75'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── Repo card (Pinned Modules style) ─────────────────────── */
function RepoCard({ to, icon, name, count, countLabel, description, tag1, tag2, tagColor, urgentCount }) {
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <div style={{
        padding: '16px', borderRadius: 6,
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', gap: 10,
        height: '100%', cursor: 'pointer', transition: 'border-color var(--transition)',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {name}
            </span>
          </div>
          <span style={{
            fontSize: 11.5, fontWeight: 600, padding: '1px 7px', borderRadius: 99, flexShrink: 0,
            backgroundColor: urgentCount ? 'rgba(248,81,73,0.15)' : 'var(--bg-active)',
            color: urgentCount ? 'var(--danger)' : 'var(--text-secondary)',
            border: `1px solid ${urgentCount ? 'rgba(248,81,73,0.3)' : 'var(--border)'}`,
          }}>
            {urgentCount ? `${urgentCount} open` : `${count} ${countLabel}`}
          </span>
        </div>

        {/* Description */}
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55, flex: 1 }}>{description}</p>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: tagColor, flexShrink: 0 }} />
            {tag1}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>{tag2}</span>
        </div>
      </div>
    </Link>
  )
}

/* ─── Deadline item ─────────────────────────────────────────── */
function DeadlineItem({ item }) {
  const daysLeft = item.due_date
    ? Math.ceil((new Date(item.due_date) - Date.now()) / 86400000)
    : null
  const urgent = daysLeft !== null && daysLeft <= 1
  const warn = daysLeft !== null && daysLeft <= 3

  return (
    <div style={{
      padding: '10px 12px', borderRadius: 6,
      border: '1px solid var(--border)',
      backgroundColor: 'var(--bg-card)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10,
      transition: 'border-color var(--transition)',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-strong)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 0 }}>
        <span style={{
          marginTop: 2, width: 14, height: 14, borderRadius: '50%', flexShrink: 0,
          border: `2px solid ${urgent ? 'var(--danger)' : warn ? 'var(--warning)' : 'var(--border-strong)'}`,
          backgroundColor: urgent ? 'rgba(248,81,73,0.15)' : 'transparent',
        }} />
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
            {daysLeft !== null && (
              <span style={{
                fontSize: 12, fontWeight: 600, padding: '1px 7px', borderRadius: 99,
                backgroundColor: urgent ? 'rgba(248,81,73,0.15)' : warn ? 'rgba(210,153,34,0.15)' : 'var(--bg-active)',
                color: urgent ? 'var(--danger)' : warn ? 'var(--warning)' : 'var(--text-muted)',
              }}>
                {daysLeft <= 0 ? 'Hari ini!' : daysLeft === 1 ? 'besok, 23:59' : `${daysLeft} hari lagi`}
              </span>
            )}
            {item.course_name && (
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>#{item.course_name?.replace(/\s+/g, '-').slice(0, 10)}</span>
            )}
          </div>
        </div>
      </div>
      <button style={{ fontSize: 11.5, color: 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 8px', cursor: 'pointer', flexShrink: 0 }}>Close</button>
    </div>
  )
}

/* ─── Terminal panel ────────────────────────────────────────── */
function TerminalPanel({ schedule }) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long' })
  const todaySlots = (schedule || []).slice(0, 3)

  return (
    <div style={{
      borderRadius: 6, border: '1px solid var(--border)',
      backgroundColor: 'var(--bg-card)', overflow: 'hidden',
    }}>
      {/* Terminal header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 12px', borderBottom: '1px solid var(--border)',
        backgroundColor: 'var(--bg-secondary)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ff5f57' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#febc2e' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#28c840' }} />
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginLeft: 6 }}>
            salas@academic-hub:~
          </span>
        </div>
        <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>bash • live</span>
      </div>

      {/* Terminal body */}
      <div style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>
        {/* Jadwal command */}
        <p style={{ color: 'var(--text-secondary)', marginBottom: 6 }}>
          <span style={{ color: 'var(--accent)' }}>$</span> ./jadwal --today ({today})
        </p>
        {todaySlots.length > 0 ? todaySlots.map((s, i) => (
          <p key={i} style={{ color: 'var(--text-primary)', marginBottom: 2, paddingLeft: 8 }}>
            <span style={{ color: 'var(--warning)' }}>{s.start_time || s.time || '??:??'}</span>
            {' '}{s.course_name || s.name || 'Mata Kuliah'}
            {s.room && <span style={{ color: 'var(--text-muted)' }}> [{s.room}]</span>}
          </p>
        )) : (
          <p style={{ color: 'var(--text-muted)', paddingLeft: 8 }}>Tidak ada jadwal hari ini.</p>
        )}

        {/* Spacer */}
        <div style={{ height: 12 }} />

        {/* Code snippet */}
        <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>const focusMode = async () =&gt; {'{'}</p>
        <p style={{ color: 'var(--text-secondary)', paddingLeft: 16, marginBottom: 2 }}>
          await study.<span style={{ color: 'var(--accent)' }}>loadMateri</span>({'{'} semester: 8 {'}'});
        </p>
        <p style={{ color: 'var(--text-secondary)', paddingLeft: 16, marginBottom: 2 }}>
          await tasks.<span style={{ color: 'var(--warning)' }}>prioritize</span>({'{'} deadline: &quot;&lt;7d&quot; {'}'});
        </p>
        <p style={{ color: 'var(--purple)', paddingLeft: 16, marginBottom: 4 }}>
          console.log(&quot;Target: Cumlaude 2026 🎓&quot;);
        </p>
        <p style={{ color: 'var(--text-muted)' }}>{'}'}</p>
      </div>
    </div>
  )
}

/* ─── Reading progress bar ──────────────────────────────────── */
function ReadingProgressBar({ books }) {
  const active = (books || []).find(b => b.status === 'reading') || (books || [])[0]
  if (!active) return null
  const pct = active.total_pages
    ? Math.round((active.current_page / active.total_pages) * 100)
    : 0

  return (
    <Link to="/reading/books" style={{ textDecoration: 'none' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 14px', borderRadius: 6,
        backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)',
        cursor: 'pointer', transition: 'border-color var(--transition)',
      }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <span style={{ fontSize: 20, flexShrink: 0 }}>📖</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>reading-tracker</span>
            <span style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
              {pct}% ({active.current_page}/{active.total_pages} hal)
            </span>
          </div>
          <div style={{ height: 4, borderRadius: 99, backgroundColor: 'var(--bg-active)', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 99, width: `${pct}%`, backgroundColor: 'var(--accent)', transition: 'width 0.5s ease' }} />
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {active.title}
          </p>
        </div>
        <FiArrowRight size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
      </div>
    </Link>
  )
}

/* ─── Stat pill ─────────────────────────────────────────────── */
function StatPill({ value, label, color }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '8px 16px', borderLeft: '1px solid var(--border)', gap: 2,
    }}>
      <span style={{ fontSize: 18, fontWeight: 700, color: color || 'var(--text-primary)', lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</span>
    </div>
  )
}

/* ─── Main Dashboard ─────────────────────────────────────────── */
export default function Dashboard() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const { data: dashData, loading, error } = useApi(() => api.getDashboard(), [], [])
  const { data: courses } = useApi(() => api.getCourses(), [], [])
  const { data: semesters } = useApi(() => api.getSemesters(), [], [])

  const stats = dashData?.stats || {}
  const announcements = dashData?.announcements || []
  const upcoming = dashData?.upcoming_deadlines || []

  // Keyboard shortcuts G+D = Dashboard (already here), G+M = Materi, etc.
  useEffect(() => {
    let g = false, timer
    const handler = (e) => {
      if (e.key === 'g' || e.key === 'G') { g = true; clearTimeout(timer); timer = setTimeout(() => { g = false }, 1500); return }
      if (!g) return
      if (e.key === 'm' || e.key === 'M') navigate('/materi')
      if (e.key === 't' || e.key === 'T') navigate('/tugas')
      if (e.key === 'c' || e.key === 'C') navigate('/catatan')
      g = false
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Announcements / Errors ── */}
      {announcements.map(ann => (
        <div key={ann.id} style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '10px 14px', borderRadius: 6,
          backgroundColor: ann.priority === 'urgent' ? 'rgba(248,81,73,0.08)' : 'rgba(210,153,34,0.08)',
          border: `1px solid ${ann.priority === 'urgent' ? 'rgba(248,81,73,0.3)' : 'rgba(210,153,34,0.3)'}`,
        }}>
          <FiAlertCircle size={15} style={{ color: ann.priority === 'urgent' ? 'var(--danger)' : 'var(--warning)', flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 13.5, fontWeight: 600, color: ann.priority === 'urgent' ? 'var(--danger)' : 'var(--warning)' }}>{ann.title}</p>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{ann.content}</p>
          </div>
        </div>
      ))}

      {/* ── Welcome header + stats ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
        padding: '16px 20px', borderRadius: 6,
        backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              Selamat Datang, Salas 👋
            </h1>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
              backgroundColor: 'rgba(63,185,80,0.12)', color: 'var(--accent)',
              border: '1px solid rgba(63,185,80,0.25)', letterSpacing: '0.05em',
            }}>SYSTEM READY</span>
          </div>
          <TypingText texts={['syncing 39 materi_', 'loading jadwal_', 'checking deadline_', 'ready to study_']} />
        </div>
        {/* Stats pills */}
        <div style={{ display: 'flex', alignItems: 'stretch' }}>
          <StatPill value={stats.semesters || 0} label="Sem" />
          <StatPill value={stats.materials || 0} label="Materi" color="var(--accent)" />
          <StatPill value={stats.assignments || 0} label="Tugas" color="var(--warning)" />
          <StatPill value={stats.notes || 0} label="Catat" color="var(--purple)" />
          <StatPill value={stats.literature || 0} label="Lit" />
        </div>
      </div>

      {/* ── Heatmap ── */}
      <div style={{ padding: '16px 20px', borderRadius: 6, backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <Heatmap weeks={22} />
      </div>

      {/* ── Pinned Modules + Deadline + Terminal ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Pinned Modules header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>Pinned Modules / Menu Utama</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>4 repositories</span>
            </div>
          </div>

          {/* Repo grid */}
          <div className="grid grid-cols-2 gap-3">
            <RepoCard
              to="/materi" icon="📚" name="materi-kuliah"
              count={stats.materials || 0} countLabel="items"
              description="Bahan perkuliahan, slide dosen, modul praktikum, dan arsip PDF semester 1–8."
              tag1="PDF / Markdown" tag2="Updated 2d ago" tagColor="#f97316"
            />
            <RepoCard
              to="/tugas" icon="📝" name="daftar-tugas"
              count={stats.assignments || 0} countLabel="open"
              urgentCount={upcoming.filter(u => {
                const d = Math.ceil((new Date(u.due_date) - Date.now()) / 86400000)
                return d <= 1
              }).length || undefined}
              description="Pelacakan tugas kuliah, proyek kelompok, dan status pengumpulan mingguan."
              tag1="3 Urgent" tag2="Due soon" tagColor="var(--warning)"
            />
            <RepoCard
              to="/catatan" icon="🗒️" name="catatan-akademik"
              count={stats.notes || 0} countLabel="items"
              description="Ringkasan materi, snippet kode penting, dan catatan cepat saat di kelas."
              tag1="Notes" tag2="Synced" tagColor="var(--accent)"
            />
            <RepoCard
              to="/literasi" icon="📰" name="literasi-jurnal"
              count={stats.literature || 0} countLabel="item"
              description="Repositori jurnal ilmiah, paper referensi, dan sitasi penelitian tugas akhir."
              tag1="BibTeX" tag2="Indexed" tagColor="var(--purple)"
            />
          </div>

          {/* Reading tracker progress */}
          <ReadingProgressBar books={dashData?.reading_books} />
        </div>

        {/* Right column — Deadline + Terminal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Deadline header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
              Deadline • 7 Hari ke Depan
            </span>
            <Link to="/tugas" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              Lihat semua <FiArrowRight size={12} />
            </Link>
          </div>

          {/* Deadline list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {loading ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: '16px 0', textAlign: 'center' }}>Memuat...</p>
            ) : upcoming.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: '16px 0', textAlign: 'center' }}>Tidak ada deadline dalam 7 hari.</p>
            ) : (
              upcoming.slice(0, 4).map(a => <DeadlineItem key={a.id} item={a} />)
            )}
          </div>

          {/* Terminal */}
          <TerminalPanel schedule={dashData?.today_schedule} />
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 6,
          backgroundColor: 'rgba(210,153,34,0.08)', border: '1px solid rgba(210,153,34,0.3)',
        }}>
          <FiAlertCircle size={15} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--warning)' }}>Gagal memuat data</p>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{error} — pastikan backend sudah aktif.</p>
          </div>
        </div>
      )}

    </div>
  )
}
