import { useMemo, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Flame, AlertCircle, CircleDot, BookOpen, BookOpenCheck, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useApi } from '../hooks/useApi'
import { api } from '../utils/api'
import { useReading } from '../reading/ReadingContext'
/* ==============================================================
   TYPEWRITER
============================================================== */
const TW_COMMANDS = [
  'git status --branch semester-8',
  'syncing materi_kuliah... [DONE]',
  'checking active_tasks... urgent!',
  'reading-tracker --streak',
]

function Typewriter({ stats }) {
  const ref = useRef(null)
  const cmds = useMemo(() => [
    `git status --branch semester-${stats.semesters || 8}`,
    `syncing ${stats.materials || 0} materi_kuliah... [DONE]`,
    `checking ${stats.assignments || 0} active_tasks... ${stats.urgentTasks || 0} urgent!`,
    `reading-tracker --streak`,
  ], [stats])

  useEffect(() => {
    let idx = 0, char = 0, del = false, t
    const tick = () => {
      const cur = cmds[idx]
      if (!del) {
        if (ref.current) ref.current.textContent = cur.slice(0, char + 1)
        char++
        if (char === cur.length) { del = true; t = setTimeout(tick, 2000); return }
      } else {
        if (ref.current) ref.current.textContent = cur.slice(0, char - 1)
        char--
        if (char === 0) { del = false; idx = (idx + 1) % cmds.length }
      }
      t = setTimeout(tick, del ? 28 : 55)
    }
    t = setTimeout(tick, 400)
    return () => clearTimeout(t)
  }, [cmds])

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '4px 12px', borderRadius: 6,
      backgroundColor: '#161b22', border: '1px solid #30363d',
      fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#58a6ff',
    }}>
      <span style={{ color: '#3fb950' }}>&#10095;</span>
      <span ref={ref} style={{ color: '#e6edf3' }} />
      <span style={{ animation: 'cursorBlink 1s infinite', display: 'inline-block', width: 7, height: 14, backgroundColor: '#3fb950', verticalAlign: 'middle' }} />
    </div>
  )
}

/* ==============================================================
   HEATMAP - gabungan reading sessions + aktivitas jadwal
============================================================== */
const HEAT_LEVELS = ['#0F1B2A', '#0E4429', '#006D32', '#26A641', '#39D353']
const HEAT_BORDER = ['1px solid #21262D', 'none', 'none', 'none', 'none']

function Heatmap({ sessions = [], scheduleSlots = {}, weeks = 26 }) {
  const { cells, totalActivity, totalDays } = useMemo(() => {
    // Hitung aktivitas per hari dari reading sessions
    const actPerDay = {}

    // 1. Reading sessions — tiap sesi = 1 aktivitas membaca
    sessions.forEach(s => {
      if (!s.date) return
      actPerDay[s.date] = (actPerDay[s.date] || 0) + 1
    })

    // 2. Aktivitas jadwal (belajar, tugas, organisasi, dll) — dari schedule slots
    // scheduleSlots = { 'Senin': [{type:'belajar', mulai, selesai},...], ... }
    // Kita perlu tahu tanggal dari nama hari
    // Pakai hari-dalam-minggu mapping ke tanggal minggu ini dan minggu lalu
    const today = new Date()
    const HARI_MAP = { 'Senin':1,'Selasa':2,'Rabu':3,'Kamis':4,'Jumat':5,'Sabtu':6,'Minggu':0 }
    // Untuk tiap hari dengan aktivitas, hitung mundur ke instance terakhir hari itu
    if (scheduleSlots && typeof scheduleSlots === 'object') {
      Object.entries(scheduleSlots).forEach(([hari, slots]) => {
        if (!slots || slots.length === 0) return
        const targetDay = HARI_MAP[hari]
        if (targetDay === undefined) return
        // Hitung berapa minggu terakhir hari ini terjadi
        for (let weekOffset = 0; weekOffset < 26; weekOffset++) {
          const d = new Date(today)
          const currentDay = d.getDay()
          let diff = targetDay - currentDay - (weekOffset * 7)
          if (diff > 0) diff -= 7
          d.setDate(d.getDate() + diff)
          const key = d.toISOString().slice(0, 10)
          if (!actPerDay[key]) {
            actPerDay[key] = slots.length  // jumlah aktivitas hari itu
          }
        }
      })
    }

    // Build grid
    const startOffset = (today.getDay() + 6) % 7
    const start = new Date(today)
    start.setDate(start.getDate() - startOffset - (weeks - 1) * 7)

    const result = []
    let totalAct = 0
    let days = 0
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const key = d.toISOString().slice(0, 10)
      const count = actPerDay[key] || 0
      if (count > 0) { totalAct += count; days++ }
      const lvl = count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : 4
      result.push({ date: key, count, lvl })
    }
    return { cells: result, totalActivity: totalAct, totalDays: days }
  }, [sessions, scheduleSlots, weeks])

  const monthsAgo = Math.round(weeks / 4.3)

  return (
    <div style={{ padding: '16px 20px', borderRadius: 6, backgroundColor: '#161b22', border: '1px solid #30363d' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Flame size={16} style={{ color: '#3fb950' }} />
          <span style={{ fontSize: 'clamp(13px, 2.5vw, 15px)', fontWeight: 600, color: '#e6edf3' }}>
            {totalActivity > 0 ? (
              <><span style={{ color: '#3fb950' }}>{totalActivity}</span>{' '}aktivitas belajar &amp; membaca dalam {monthsAgo} bulan terakhir</>
            ) : (
              <span style={{ color: '#8b949e' }}>Belum ada aktivitas tercatat &mdash; mulai di Reading Tracker atau Jadwal</span>
            )}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8b949e' }}>
          <span>Less</span>
          {HEAT_LEVELS.map((c, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: c, border: HEAT_BORDER[i] }} />
          ))}
          <span>More</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 4 }}>
        {Array.from({ length: weeks }, (_, w) => (
          <div key={w} style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
            {Array.from({ length: 7 }, (_, d) => {
              const cell = cells[w * 7 + d]
              return (
                <div key={d}
                  title={cell ? `${cell.date}: ${cell.count} aktivitas` : ''}
                  style={{
                    width: 14, height: 14, borderRadius: 2,
                    backgroundColor: HEAT_LEVELS[cell?.lvl ?? 0],
                    border: HEAT_BORDER[cell?.lvl ?? 0],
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

/* ==============================================================
   REPO CARD
============================================================== */
function RepoCard({ to, icon: Icon, iconColor = '#8b949e', name, badge, badgeStyle, description, dotColor, tag1, tag2 }) {
  const [hovered, setHovered] = useState(false)
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          padding: 16, borderRadius: 6, height: '100%',
          backgroundColor: hovered ? '#191f27' : '#161b22',
          border: `1px solid ${hovered ? '#58a6ff' : '#30363d'}`,
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          cursor: 'pointer', transition: 'border-color 0.15s, background-color 0.15s',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 'clamp(12px, 2vw, 14px)', fontWeight: 600, color: '#58a6ff' }}>
              {Icon && <Icon size={15} style={{ color: iconColor }} />}
              {name}
            </span>
            <span style={{ padding: '1px 8px', borderRadius: 99, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, flexShrink: 0, ...badgeStyle }}>{badge}</span>
          </div>
          <p style={{ fontSize: 'clamp(12px, 1.8vw, 13px)', color: '#8b949e', lineHeight: 1.6 }}>{description}</p>
        </div>
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(48,54,61,0.6)', display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8b949e', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: dotColor }} />
            {tag1}
          </span>
          <span>{tag2}</span>
        </div>
      </div>
    </Link>
  )
}

/* ==============================================================
   DEADLINE ITEM
============================================================== */
function DeadlineItem({ item, isLast }) {
  const [closed, setClosed] = useState(false)
  const daysLeft = item.due_date ? Math.ceil((new Date(item.due_date) - Date.now()) / 86400000) : null
  const urgent = daysLeft !== null && daysLeft <= 1
  const warn = daysLeft !== null && daysLeft <= 3

  if (closed) return (
    <div style={{ padding: '12px 14px', opacity: 0.4, borderBottom: isLast ? 'none' : '1px solid #30363d', display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#bc8cff' }}>&#10003; Closed</span>
      <span style={{ fontSize: 13, color: '#8b949e', textDecoration: 'line-through' }}>{item.title}</span>
    </div>
  )

  return (
    <div style={{
      padding: '12px 14px', borderBottom: isLast ? 'none' : '1px solid #30363d',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10,
      transition: 'background-color 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(28,33,40,0.6)'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 0 }}>
        {urgent
          ? <AlertCircle size={15} style={{ color: '#f85149', flexShrink: 0, marginTop: 2 }} />
          : <CircleDot size={15} style={{ color: warn ? '#d29922' : '#8b949e', flexShrink: 0, marginTop: 2 }} />
        }
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#e6edf3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 5 }}>
            {item.title}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {daysLeft !== null && (
              <span style={{
                padding: '1px 6px', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
                backgroundColor: urgent ? 'rgba(248,81,73,0.15)' : warn ? 'rgba(210,153,34,0.15)' : 'rgba(48,54,61,0.5)',
                color: urgent ? '#f85149' : warn ? '#d29922' : '#8b949e',
                border: `1px solid ${urgent ? 'rgba(248,81,73,0.3)' : warn ? 'rgba(210,153,34,0.3)' : '#30363d'}`,
              }}>
                {daysLeft <= 0 ? 'hari ini!' : daysLeft === 1 ? 'besok, 23:59' : `${daysLeft} hari lagi`}
              </span>
            )}
            {item.course_name && (
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8b949e' }}>
                #{item.course_name.replace(/\s+/g, '-').slice(0, 12)}
              </span>
            )}
          </div>
        </div>
      </div>
      <button onClick={() => setClosed(true)} style={{
        padding: '3px 7px', borderRadius: 4, border: '1px solid #30363d',
        backgroundColor: 'transparent', color: '#8b949e',
        fontFamily: 'JetBrains Mono, monospace', fontSize: 11, cursor: 'pointer',
        flexShrink: 0, transition: 'all 0.15s',
      }}
        onMouseEnter={e => { e.currentTarget.style.color = '#3fb950'; e.currentTarget.style.borderColor = '#3fb950' }}
        onMouseLeave={e => { e.currentTarget.style.color = '#8b949e'; e.currentTarget.style.borderColor = '#30363d' }}
      >Close</button>
    </div>
  )
}

/* ==============================================================
   TERMINAL WIDGET
============================================================== */
const CODE_SNIPPETS = [
  `await study.loadMateri({ semester: 8 });\nawait tasks.prioritize({ deadline: "< 7d" });\nconsole.log("Target: Cumlaude 2026");`,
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
      if (codeRef.current) codeRef.current.textContent = snip.slice(0, sc + 1) + '\u25cb'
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
    <div style={{ borderRadius: 6, border: '1px solid #30363d', backgroundColor: '#090d13', overflow: 'hidden', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', backgroundColor: '#161b22', borderBottom: '1px solid #30363d' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'rgba(248,81,73,0.8)' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'rgba(210,153,34,0.8)' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'rgba(63,185,80,0.8)' }} />
          <span style={{ marginLeft: 8, fontSize: 11, color: '#8b949e' }}>salas@academic-hub:~</span>
        </div>
        <span style={{ fontSize: 10, color: '#3fb950' }}>bash &bull; live</span>
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <p style={{ fontSize: 11, color: '#8b949e', marginBottom: 5 }}>
            <span style={{ color: '#3fb950' }}>$</span> ./jadwal --today ({today})
          </p>
          <div style={{ paddingLeft: 8, borderLeft: '1px solid #30363d', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {todaySlots.length > 0 ? todaySlots.map((s, i) => (
              <p key={i} style={{ fontSize: 11 }}>
                <span style={{ color: '#58a6ff' }}>{s.start_time || s.time || '??:??'}</span>
                {' '}<span style={{ color: '#e6edf3' }}>{s.course_name || s.name}</span>
                {s.room && <span style={{ color: '#8b949e' }}> [{s.room}]</span>}
              </p>
            )) : (
              <>
                <p style={{ fontSize: 11 }}><span style={{ color: '#58a6ff' }}>08:00</span> <span style={{ color: '#e6edf3' }}>Pemrograman Web Lanjut</span> <span style={{ color: '#8b949e' }}>[Lab 3]</span></p>
                <p style={{ fontSize: 11 }}><span style={{ color: '#58a6ff' }}>13:00</span> <span style={{ color: '#e6edf3' }}>Sistem Terdistribusi</span> <span style={{ color: '#8b949e' }}>[R.402]</span></p>
              </>
            )}
          </div>
        </div>
        <div style={{ paddingTop: 8, borderTop: '1px solid rgba(48,54,61,0.7)' }}>
          <p style={{ fontSize: 11, color: '#8b949e', marginBottom: 4 }}>
            <span style={{ color: '#bc8cff' }}>const</span> <span style={{ color: '#58a6ff' }}>focusMode</span> = <span style={{ color: '#d29922' }}>async</span> {'() => {'}
          </p>
          <pre ref={codeRef} style={{ fontSize: 11, color: 'rgba(63,185,80,0.9)', paddingLeft: 12, overflowX: 'auto', lineHeight: 1.6, minHeight: 48 }} />
          <p style={{ fontSize: 11, color: '#8b949e' }}>{'}'};</p>
        </div>
      </div>
    </div>
  )
}

/* ==============================================================
   READING TRACKER BAR - data nyata dari ReadingContext
============================================================== */
function ReadingBar({ readingBooks }) {
  const [hovered, setHovered] = useState(false)
  // Prioritas: sedang dibaca, lalu buku pertama
  const active = (readingBooks || []).find(b => b.status === 'Sedang Dibaca') || (readingBooks || [])[0]
  const pct = active?.totalPages && active?.currentPage
    ? Math.round((active.currentPage / active.totalPages) * 100)
    : (active?.total_pages && active?.current_page
      ? Math.round((active.current_page / active.total_pages) * 100)
      : null)

  return (
    <Link to="/reading/books" style={{ textDecoration: 'none' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          padding: 14, borderRadius: 6,
          backgroundColor: hovered ? '#191f27' : '#161b22',
          border: `1px solid ${hovered ? '#58a6ff' : '#30363d'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14,
          cursor: 'pointer', transition: 'all 0.15s', flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 6, flexShrink: 0, backgroundColor: 'rgba(63,185,80,0.15)', border: '1px solid rgba(63,185,80,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3fb950' }}>
            <BookOpenCheck size={15} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#e6edf3' }}>reading-tracker</span>
              {active && pct !== null && (
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3fb950' }}>
                  {pct}% ({active.currentPage || active.current_page || 0}/{active.totalPages || active.total_pages || '?'} hal)
                </span>
              )}
              {!active && (
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8b949e' }}>Belum ada buku aktif</span>
              )}
            </div>
            <p style={{ fontSize: 12, color: '#8b949e', marginTop: 2 }}>
              {active?.title || 'Tambah buku di Reading Tracker'}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          {pct !== null && (
            <div style={{ width: 100, height: 6, borderRadius: 99, backgroundColor: '#0d1117', border: '1px solid #30363d', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#3fb950', borderRadius: 99 }} />
            </div>
          )}
          <ArrowRight size={14} style={{ color: '#8b949e', flexShrink: 0 }} />
        </div>
      </div>
    </Link>
  )
}

/* ==============================================================
   MAIN DASHBOARD
============================================================== */
/* AI Widget */
function AiWidget() {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  return (
    <div onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
      style={{ borderRadius:6,overflow:'hidden',backgroundColor:hovered?'#191f27':'#161b22',border:hovered?'1px solid #58a6ff':'1px solid #30363d',transition:'all 0.2s',cursor:'pointer' }}
      onClick={()=>navigate('/ai')}
    >
      <div style={{display:'flex',alignItems:'stretch'}}>
        <div style={{flex:1,padding:'18px 20px',background:'linear-gradient(135deg,rgba(88,166,255,0.05) 0%,rgba(63,185,80,0.03) 100%)'}}>
          <div style={{fontSize:28,marginBottom:8}}>&#129302;</div>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:5}}>
            <span style={{fontFamily:'JetBrains Mono, monospace',fontSize:15,fontWeight:700,color:'#58a6ff'}}>ai-agent</span>
            <span style={{padding:'1px 6px',borderRadius:4,fontFamily:'JetBrains Mono, monospace',fontSize:9,fontWeight:700,backgroundColor:'rgba(248,81,73,0.1)',border:'1px solid rgba(248,81,73,0.3)',color:'#F85149'}}>NEW</span>
          </div>
          <p style={{fontSize:12,color:'#8b949e',lineHeight:1.6}}>Tanya materi kuliah, buku, dan jurnal langsung dari dokumenmu. AI menjawab berdasarkan konten yang sudah kamu upload.</p>
          <div style={{display:'inline-flex',alignItems:'center',gap:5,marginTop:8,padding:'2px 8px',borderRadius:99,backgroundColor:'rgba(63,185,80,0.08)',border:'1px solid rgba(63,185,80,0.2)',fontFamily:'JetBrains Mono, monospace',fontSize:10,color:'#3fb950'}}>
            <span style={{width:5,height:5,borderRadius:'50%',backgroundColor:'#3fb950',display:'inline-block',animation:'ping 2s infinite'}} />
            CRAG + Agentic RAG &bull; Gemini Flash
          </div>
        </div>
        <div style={{width:190,padding:'16px 14px',borderLeft:'1px solid #21262d',backgroundColor:'rgba(0,0,0,0.15)',display:'flex',flexDirection:'column',gap:8}}>
          <button onClick={e=>{e.stopPropagation();navigate('/ai/materi')}} style={{width:'100%',padding:'8px 10px',borderRadius:5,border:'1px solid rgba(88,166,255,0.25)',backgroundColor:'rgba(88,166,255,0.08)',color:'#58a6ff',fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'JetBrains Mono, monospace'}}>
            &#127891; Asisten Akademik
          </button>
          <button onClick={e=>{e.stopPropagation();navigate('/ai/literasi')}} style={{width:'100%',padding:'8px 10px',borderRadius:5,border:'1px solid rgba(188,140,255,0.25)',backgroundColor:'rgba(188,140,255,0.08)',color:'#bc8cff',fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'JetBrains Mono, monospace'}}>
            &#128218; Asisten Literasi
          </button>
          <p style={{fontFamily:'JetBrains Mono, monospace',fontSize:10,color:'#484f58',textAlign:'center',paddingTop:4,borderTop:'1px solid #21262d'}}>Klik untuk mulai sesi belajar</p>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { isAdmin } = useAuth()
  const { data: dashData, loading, error } = useApi(() => api.getDashboard(), [], [])
  // Ambil data reading dan jadwal dari localStorage — data nyata
  const { books: readingBooks, sessions: readingSessions } = useReading()

  // Ambil schedule slots dari localStorage untuk heatmap
  const scheduleSlots = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('sk_schedule_v2')) || {} } catch { return {} }
  }, [])

  const stats = dashData?.stats || {}
  const announcements = dashData?.announcements || []
  const upcoming = dashData?.upcoming_deadlines || []

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Announcements */}
      {announcements.map(ann => (
        <div key={ann.id} style={{
          display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 6,
          backgroundColor: ann.priority === 'urgent' ? 'rgba(248,81,73,0.08)' : 'rgba(210,153,34,0.08)',
          border: `1px solid ${ann.priority === 'urgent' ? 'rgba(248,81,73,0.3)' : 'rgba(210,153,34,0.3)'}`,
        }}>
          <AlertCircle size={15} style={{ color: ann.priority === 'urgent' ? '#f85149' : '#d29922', flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: ann.priority === 'urgent' ? '#f85149' : '#d29922' }}>{ann.title}</p>
            <p style={{ fontSize: 12, color: '#8b949e', marginTop: 2 }}>{ann.content}</p>
          </div>
        </div>
      ))}

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 6, backgroundColor: 'rgba(210,153,34,0.08)', border: '1px solid rgba(210,153,34,0.3)', fontSize: 12.5, color: '#d29922', fontFamily: 'JetBrains Mono, monospace' }}>
          &#9888; Gagal memuat data dari backend: {error}
        </div>
      )}

      {/* Welcome header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 14, paddingBottom: 18, borderBottom: '1px solid #30363d',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h1 style={{ fontSize: 'clamp(18px, 4vw, 24px)', fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>
              Selamat Datang, Salas &#128075;
            </h1>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 8px',
              borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
              backgroundColor: 'rgba(63,185,80,0.1)', border: '1px solid rgba(63,185,80,0.3)', color: '#3fb950',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#3fb950', animation: 'ping 1.5s infinite' }} />
              SYSTEM READY
            </span>
          </div>
          <Typewriter stats={stats} />
        </div>

        {/* Stats pills - desktop: sebelah kanan judul | mobile: di bawah (flex-wrap) */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(5,1fr)',
          borderRadius: 6, border: '1px solid #30363d',
          backgroundColor: '#161b22', overflow: 'hidden', flexShrink: 0,
          width: '100%',
        }} className="stats-bar">
          <style>{`
            @media (min-width: 640px) { .stats-bar { width: auto !important; } }
          `}</style>
          {[
            { val: stats.semesters || '-',  label: 'Sem',    color: '#e6edf3' },
            { val: stats.materials || '-',  label: 'Materi', color: '#58a6ff' },
            { val: stats.assignments || '-',label: 'Tugas',  color: '#d29922' },
            { val: stats.notes || '-',       label: 'Catat',  color: '#3fb950' },
            { val: stats.literature || '-', label: 'Lit',    color: '#bc8cff' },
          ].map(({ val, label, color }, i) => (
            <div key={i} style={{ padding: '10px 10px', textAlign: 'center', borderLeft: i === 0 ? 'none' : '1px solid #30363d' }}>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 'clamp(14px, 2vw, 18px)', fontWeight: 700, color, lineHeight: 1 }}>{val}</p>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8b949e', textTransform: 'uppercase', marginTop: 3 }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap - gabungan reading sessions + aktivitas jadwal */}
      <Heatmap sessions={readingSessions} scheduleSlots={scheduleSlots} weeks={26} />
      <Heatmap sessions={readingSessions} scheduleSlots={scheduleSlots} weeks={26} />

      {/* AI Agent Widget */}
      <AiWidget />
      {/* Main workspace - responsif di mobile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20 }} className="dashboard-grid">
        <style>{`
          @media (min-width: 1024px) {
            .dashboard-grid { grid-template-columns: 1fr 360px !important; }
          }
          @media (max-width: 640px) {
            .repo-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>

        {/* LEFT: Pinned Modules */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e' }}>
              Pinned Modules / Menu Utama
            </h2>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#8b949e' }}>4 repositories</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} className="repo-grid">
            <RepoCard
              to="/materi"
              icon={BookOpen} iconColor="#8b949e"
              name="materi-kuliah"
              badge={stats.materials != null ? `${stats.materials} items` : '...'}
              badgeStyle={{ border: '1px solid #30363d', color: '#8b949e' }}
              description="Bahan perkuliahan, slide dosen, modul praktikum, dan arsip PDF."
              dotColor="#58a6ff" tag1="PDF / Markdown" tag2="Updated 2d ago"
            />
            <RepoCard
              to="/tugas"
              icon={IssueIcon} iconColor="#d29922"
              name="daftar-tugas"
              badge={stats.assignments != null ? `${stats.assignments} open` : '...'}
              badgeStyle={{ backgroundColor: 'rgba(210,153,34,0.15)', color: '#d29922', border: '1px solid rgba(210,153,34,0.3)' }}
              description="Pelacakan tugas kuliah, proyek kelompok, dan status pengumpulan."
              dotColor="#d29922" tag1="Urgent" tag2="Due soon"
            />
            <RepoCard
              to="/catatan"
              icon={FileCode2Icon} iconColor="#3fb950"
              name="catatan-akademik"
              badge={stats.notes != null ? `${stats.notes} items` : '...'}
              badgeStyle={{ border: '1px solid #30363d', color: '#8b949e' }}
              description="Ringkasan materi, snippet kode penting, dan catatan cepat kelas."
              dotColor="#3fb950" tag1="Notes" tag2="Synced"
            />
            <RepoCard
              to="/literasi"
              icon={LibraryIcon} iconColor="#bc8cff"
              name="literasi-jurnal"
              badge={stats.literature != null ? `${stats.literature} items` : '...'}
              badgeStyle={{ border: '1px solid #30363d', color: '#8b949e' }}
              description="Jurnal ilmiah, paper referensi, dan sitasi penelitian tugas akhir."
              dotColor="#bc8cff" tag1="BibTeX" tag2="Indexed"
            />
          </div>

          {/* Reading tracker bar - data nyata */}
          <ReadingBar readingBooks={readingBooks} />
        </div>

        {/* RIGHT: Deadline + Terminal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8b949e' }}>
              Deadline &bull; 7 Hari ke Depan
            </h2>
            <Link to="/tugas" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#58a6ff', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
            >Lihat semua &rarr;</Link>
          </div>

          <div style={{ borderRadius: 6, border: '1px solid #30363d', backgroundColor: '#161b22', overflow: 'hidden' }}>
            {loading ? (
              <p style={{ padding: 14, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#8b949e', textAlign: 'center' }}>Memuat...</p>
            ) : upcoming.length === 0 ? (
              <p style={{ padding: 14, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#8b949e', textAlign: 'center' }}>Tidak ada deadline dalam 7 hari.</p>
            ) : (
              upcoming.slice(0, 4).map((a, i) => (
                <DeadlineItem key={a.id} item={a} isLast={i === Math.min(upcoming.length, 4) - 1} />
              ))
            )}
          </div>

          <TerminalWidget schedule={dashData?.today_schedule} />
        </div>
      </div>

    </div>
  )
}

/* -- Icon helpers -- */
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
function IssueIcon({ size, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={style}>
      <circle cx="8" cy="8" r="6" stroke="#d29922" strokeWidth="1.5" fill="none"/>
      <circle cx="8" cy="8" r="2" fill="#d29922"/>
    </svg>
  )
}
