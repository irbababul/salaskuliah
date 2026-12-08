import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { FiX, FiLayers, FiCheckCircle, FiAlertOctagon, FiClock,
         FiTrendingUp, FiPieChart, FiZap, FiList,
         FiPlus, FiGrid, FiChevronRight,
         FiEdit2, FiTrash2 } from 'react-icons/fi'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { AdminDeleteModal } from '../components/AdminToolbar'
import { useAuth } from '../contexts/AuthContext'
import { formatDate } from '../utils/helpers'
import { useApi } from '../hooks/useApi'
import { adminApi, api } from '../utils/api'

/* ═══════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════ */
const PRIORITY_META = {
  P0: { label: 'P0 &#8226; CRITICAL', color: '#F85149', bg: 'rgba(248,81,73,0.12)', border: 'rgba(248,81,73,0.3)',  borderLeft: '4px solid #F85149' },
  P1: { label: 'P1 &#8226; HIGH',     color: '#D29922', bg: 'rgba(210,153,34,0.12)', border: 'rgba(210,153,34,0.3)', borderLeft: '4px solid #D29922' },
  P2: { label: 'P2 &#8226; MEDIUM',   color: '#58A6FF', bg: 'rgba(88,166,255,0.12)', border: 'rgba(88,166,255,0.3)',  borderLeft: '4px solid #58A6FF' },
}
const PIE_COLORS_COURSE    = ['#F85149','#D29922','#BC8CFF','#58A6FF','#3FB950','#E6EDF3','#F0883E','#A5D6FF']
const PIE_COLORS_PRIORITY  = ['#F85149','#D29922','#58A6FF']

function daysLeft(dueDateStr) {
  if (!dueDateStr) return null
  const diff = Math.ceil((new Date(dueDateStr) - Date.now()) / 86400000)
  return diff
}
function dueLabel(d) {
  if (d === null) return 'Tanpa deadline'
  if (d < 0)  return `${Math.abs(d)} hari terlambat`
  if (d === 0) return 'Hari ini!'
  if (d === 1) return 'Besok'
  return `${d} hari lagi`
}
function getPriority(a) {
  if (a.priority) return a.priority
  const d = daysLeft(a.due_date)
  if (d !== null && d <= 3) return 'P0'
  if (d !== null && d <= 10) return 'P1'
  return 'P2'
}

/* ═══════════════════════════════════════════════════════════
   TYPEWRITER
═══════════════════════════════════════════════════════════ */
function Typewriter({ messages }) {
  const ref = useRef(null)
  const state = useRef({ idx: 0, char: 0, del: false })

  useEffect(() => {
    if (!messages?.length) return
    let t
    const tick = () => {
      const { idx, char, del } = state.current
      const cur = messages[idx] || ''
      if (!del) {
        if (ref.current) ref.current.textContent = cur.slice(0, char + 1)
        state.current.char++
        if (state.current.char === cur.length) {
          state.current.del = true
          t = setTimeout(tick, 2200); return
        }
      } else {
        if (ref.current) ref.current.textContent = cur.slice(0, char - 1)
        state.current.char--
        if (state.current.char === 0) {
          state.current.del = false
          state.current.idx = (idx + 1) % messages.length
        }
      }
      t = setTimeout(tick, del ? 25 : 48)
    }
    t = setTimeout(tick, 300)
    return () => clearTimeout(t)
  }, [messages])

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '4px 12px', borderRadius: 6,
      backgroundColor: '#161B22', border: '1px solid #30363D',
      fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#8B949E',
      maxWidth: '100%', overflow: 'hidden',
    }}>
      <span style={{ color: '#3FB950', flexShrink: 0 }}>&#10095;</span>
      <span ref={ref} style={{ color: '#E6EDF3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} />
      <span style={{ display: 'inline-block', width: 7, height: 13, backgroundColor: '#3FB950', animation: 'cursorBlink 1s infinite', flexShrink: 0, verticalAlign: 'middle' }} />
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   KPI CARD
═══════════════════════════════════════════════════════════ */
function KpiCard({ label, value, sub, color, icon: Icon, iconColor, borderColor }) {
  return (
    <div style={{
      padding: '14px 16px', borderRadius: 6,
      backgroundColor: '#161B22',
      border: `1px solid ${borderColor || '#30363D'}`,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8B949E' }}>{label}</span>
        {Icon && <Icon size={15} style={{ color: iconColor || '#8B949E' }} />}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}>{value}</span>
        {sub && <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: sub.includes('overdue') || sub.includes('minggu') ? '#3FB950' : '#D29922', flexShrink: 0 }}>{sub}</span>}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   PIE CHART CUSTOM TOOLTIP
═══════════════════════════════════════════════════════════ */
function PieTip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#0D1117', border: '1px solid #30363D', borderRadius: 6, padding: '7px 12px', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
      <p style={{ color: '#E6EDF3', fontWeight: 600 }}>{payload[0].name}</p>
      <p style={{ color: payload[0].fill }}>{payload[0].value} tugas</p>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   TASK ITEM CARD
═══════════════════════════════════════════════════════════ */
function TaskCard({ item, onToggle, onClick, isAdmin, onEdit, onDelete }) {
  const done = item.status === 'Selesai'
  const prio = getPriority(item)
  const meta = PRIORITY_META[prio]
  const d = daysLeft(item.due_date)

  return (
    <div
      onClick={() => onClick(item)}
      style={{
        padding: '12px 16px', borderRadius: 6, cursor: 'pointer',
        backgroundColor: '#161B22',
        border: `1px solid ${done ? 'rgba(63,185,80,0.25)' : '#30363D'}`,
        borderLeft: done ? '4px solid #3FB950' : meta.borderLeft,
        opacity: done ? 0.65 : 1,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        transition: 'border-color 0.15s, background-color 0.15s',
      }}
      onMouseEnter={e => { if (!done) { e.currentTarget.style.borderColor = '#58A6FF'; e.currentTarget.style.backgroundColor = '#191F27' } }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = done ? 'rgba(63,185,80,0.25)' : '#30363D'; e.currentTarget.style.backgroundColor = '#161B22' }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0, flex: 1 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 7 }}>
          <span style={{
            padding: '1px 7px', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700,
            backgroundColor: done ? 'rgba(63,185,80,0.12)' : meta.bg,
            color: done ? '#3FB950' : meta.color,
            border: `1px solid ${done ? 'rgba(63,185,80,0.3)' : meta.border}`,
            flexShrink: 0,
          }}>
            {done ? '&#10003; DONE' : <span dangerouslySetInnerHTML={{ __html: meta.label }} />}
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, color: done ? '#8B949E' : '#E6EDF3', textDecoration: done ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.title}
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
          <span style={{ color: '#58A6FF' }}>{item.courseName}</span>
          <span style={{ color: '#484F58' }}>&bull;</span>
          <span style={{ color: !done && d !== null && d <= 3 ? '#F85149' : '#8B949E', fontWeight: !done && d !== null && d <= 3 ? 600 : 400 }}>
            {done ? 'Selesai' : dueLabel(d)}
          </span>
          {item.assignment_type && (
            <>
              <span style={{ color: '#484F58' }}>&bull;</span>
              <span style={{ color: '#8B949E', textTransform: 'capitalize' }}>{item.assignment_type}</span>
            </>
          )}
        </div>
      </div>

      {/* Right: progress + actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {/* Mini progress bar */}
        <div style={{ width: 60, height: 4, borderRadius: 99, backgroundColor: '#0D1117', border: '1px solid #30363D', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: done ? '100%' : '0%', backgroundColor: done ? '#3FB950' : '#58A6FF', borderRadius: 99 }} />
        </div>

        {/* Admin actions */}
        {isAdmin && (
          <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
            <button onClick={() => onEdit(item)} style={{ width: 26, height: 26, borderRadius: 5, border: 'none', backgroundColor: 'rgba(88,166,255,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#58A6FF' }}>
              <FiEdit2 size={11} />
            </button>
            <button onClick={() => onDelete(item)} style={{ width: 26, height: 26, borderRadius: 5, border: 'none', backgroundColor: 'rgba(248,81,73,0.08)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F85149' }}>
              <FiTrash2 size={11} />
            </button>
          </div>
        )}

        {/* Toggle status */}
        <button
          onClick={e => { e.stopPropagation(); onToggle(item) }}
          style={{
            padding: '4px 10px', borderRadius: 5, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 500,
            border: `1px solid ${done ? 'rgba(63,185,80,0.3)' : '#30363D'}`,
            backgroundColor: done ? 'rgba(63,185,80,0.08)' : 'transparent',
            color: done ? '#3FB950' : '#8B949E',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.15s',
          }}
          onMouseEnter={e => { if (!done) { e.currentTarget.style.borderColor = '#58A6FF'; e.currentTarget.style.color = '#E6EDF3' } }}
          onMouseLeave={e => { if (!done) { e.currentTarget.style.borderColor = '#30363D'; e.currentTarget.style.color = '#8B949E' } }}
        >
          {done ? 'Selesai' : 'Belum'} <FiChevronRight size={11} />
        </button>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   MATRIX CARD (smaller)
═══════════════════════════════════════════════════════════ */
function MatrixCard({ item, onToggle, onClick }) {
  const done = item.status === 'Selesai'
  const d = daysLeft(item.due_date)
  return (
    <div
      onClick={() => onClick(item)}
      style={{
        padding: '10px 12px', borderRadius: 6, cursor: 'pointer',
        backgroundColor: '#0D1117', border: '1px solid #30363D',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        transition: 'border-color 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#58A6FF'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#30363D'}
    >
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#E6EDF3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
        <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#58A6FF', marginTop: 2 }}>
          {item.courseName} <span style={{ color: '#8B949E' }}>&bull; {done ? 'Selesai' : dueLabel(d)}</span>
        </p>
      </div>
      <button
        onClick={e => { e.stopPropagation(); onToggle(item) }}
        style={{ padding: '3px 8px', borderRadius: 4, border: '1px solid #30363D', backgroundColor: 'transparent', color: '#8B949E', fontFamily: 'JetBrains Mono, monospace', fontSize: 10, cursor: 'pointer', flexShrink: 0 }}
      >
        {done ? 'Undo' : 'Done &#10003;'}
      </button>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   DETAIL MODAL
═══════════════════════════════════════════════════════════ */
function DetailModal({ item, onClose, onToggle }) {
  if (!item) return null
  const prio = getPriority(item)
  const meta = PRIORITY_META[prio]
  const d = daysLeft(item.due_date)
  const done = item.status === 'Selesai'

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 520, backgroundColor: '#161B22', border: '1px solid #30363D', borderRadius: 8, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '12px 16px', backgroundColor: '#1C2128', borderBottom: '1px solid #30363D', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
            <span style={{ padding: '2px 8px', borderRadius: 4, backgroundColor: meta.bg, color: meta.color, border: `1px solid ${meta.border}`, fontWeight: 700 }}
              dangerouslySetInnerHTML={{ __html: meta.label }} />
            <span style={{ color: '#58A6FF' }}>{item.courseName}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B949E', display: 'flex' }}><FiX size={16} /></button>
        </div>
        {/* Body */}
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: '#E6EDF3', marginBottom: 5 }}>{item.title}</h3>
            <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#D29922' }}>
              Deadline: {item.due_date ? formatDate(item.due_date) : 'Tidak ada'} &bull; {dueLabel(d)}
            </p>
          </div>
          {item.description && (
            <p style={{ fontSize: 13, color: '#8B949E', lineHeight: 1.65 }}>{item.description}</p>
          )}
          {item.tags && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {item.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                <span key={t} style={{ padding: '2px 8px', borderRadius: 99, backgroundColor: 'rgba(88,166,255,0.08)', color: '#58A6FF', border: '1px solid rgba(88,166,255,0.2)', fontSize: 11 }}>{t}</span>
              ))}
            </div>
          )}
          <div style={{ padding: '10px 14px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
            Tipe: <span style={{ color: '#E6EDF3', textTransform: 'capitalize' }}>{item.assignment_type || 'individual'}</span>
            {item.semesterName && <span> &bull; {item.semesterName}</span>}
          </div>
        </div>
        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #30363D', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onClose} style={{ padding: '7px 14px', borderRadius: 6, border: '1px solid #30363D', background: 'none', color: '#8B949E', fontSize: 13, cursor: 'pointer' }}>Tutup</button>
          <button
            onClick={() => { onToggle(item); onClose() }}
            style={{ padding: '7px 16px', borderRadius: 6, border: 'none', backgroundColor: done ? '#161B22' : '#238636', color: done ? '#8B949E' : '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', border: done ? '1px solid #30363D' : 'none' }}
          >
            {done ? 'Kembalikan ke Belum' : 'Tandai Selesai &#10003;'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   ADD/EDIT MODAL
═══════════════════════════════════════════════════════════ */
function TaskFormModal({ data, courses, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    course_id: data?.course_id || '',
    title: data?.title || '',
    description: data?.description || '',
    due_date: data?.due_date || '',
    assignment_type: data?.assignment_type || 'individual',
    tags: data?.tags || '',
    priority: data?.priority || 'P1',
  })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const inp = { width: '100%', padding: '9px 12px', borderRadius: 6, border: '1px solid #30363D', backgroundColor: '#0D1117', color: '#E6EDF3', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 480, backgroundColor: '#161B22', border: '1px solid #30363D', borderRadius: 8, overflow: 'hidden', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ padding: '12px 16px', backgroundColor: '#1C2128', borderBottom: '1px solid #30363D', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#E6EDF3' }}>
            {data ? 'Edit Tugas' : '+ Tambah Tugas & Skala Prioritas'}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B949E', display: 'flex' }}><FiX size={16} /></button>
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Mata Kuliah *</label>
            <select value={form.course_id} onChange={e => set('course_id', e.target.value)} style={inp}>
              <option value="">-- Pilih Mata Kuliah --</option>
              {courses.map(c => <option key={c.id} value={c.id}>{(c.code ? c.code + ' - ' : '') + c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Judul Tugas *</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Contoh: Laporan Praktikum Clustering" style={inp} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Skala Prioritas</label>
              <select value={form.priority} onChange={e => set('priority', e.target.value)} style={{ ...inp, borderColor: form.priority === 'P0' ? 'rgba(248,81,73,0.4)' : form.priority === 'P1' ? 'rgba(210,153,34,0.4)' : '#30363D' }}>
                <option value="P0">P0 - Urgent &amp; Penting</option>
                <option value="P1">P1 - Penting (Jadwalkan)</option>
                <option value="P2">P2 - Cicil / Normal</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Deadline</label>
              <input type="date" value={form.due_date} onChange={e => set('due_date', e.target.value)} style={inp} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Tipe</label>
            <select value={form.assignment_type} onChange={e => set('assignment_type', e.target.value)} style={inp}>
              <option value="individual">Individu</option>
              <option value="group">Kelompok</option>
              <option value="quiz">Kuis</option>
              <option value="exam">Ujian</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Deskripsi</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} style={{ ...inp, resize: 'none' }} placeholder="Deskripsi tugas..." />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#8B949E', marginBottom: 5, fontFamily: 'JetBrains Mono, monospace' }}>Tags (pisah koma)</label>
            <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="UAS, Aljabar, Kelompok" style={inp} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
            <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #30363D', background: 'none', color: '#8B949E', fontSize: 13, cursor: 'pointer' }}>Batal</button>
            <button
              onClick={() => !loading && onSave(form)}
              disabled={loading || !form.title || !form.course_id}
              style={{ padding: '8px 18px', borderRadius: 6, border: 'none', backgroundColor: '#238636', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: loading || !form.title || !form.course_id ? 0.5 : 1 }}
            >
              {loading ? 'Menyimpan...' : 'Simpan Tugas'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════ */
export default function Tugas() {
  const { isAdmin } = useAuth()
  const [viewMode, setViewMode]       = useState('list')    // 'list' | 'matrix'
  const [pieMode, setPieMode]         = useState('course')  // 'course' | 'priority'
  const [filterSem, setFilterSem]     = useState('')
  const [filterCourse, setFilterCourse] = useState('')
  const [filterPrio, setFilterPrio]   = useState('all')
  const [search, setSearch]           = useState('')
  const [detailItem, setDetailItem]   = useState(null)
  const [modal, setModal]             = useState(null)       // {type:'add'} | {type:'edit', data}
  const [saving, setSaving]           = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: rawAssignments, reload } = useApi(() => isAdmin ? adminApi.getAssignments() : api.getAssignments(), [isAdmin], [])
  const { data: rawCourses }             = useApi(() => isAdmin ? adminApi.getCourses() : api.getCourses(), [isAdmin], [])
  const { data: rawSemesters }           = useApi(() => isAdmin ? adminApi.getSemesters() : api.getSemesters(), [isAdmin], [])

  const courseList = rawCourses || []
  const semList = (rawSemesters || []).sort((a, b) => Number(a.order_index || 0) - Number(b.order_index || 0))

  // Merge assignment + course + semester names
  const allItems = useMemo(() => (rawAssignments || []).filter(a => !a.deleted_at).map(a => {
    const course = courseList.find(c => c.id === a.course_id) || {}
    const sem    = semList.find(s => s.id === course.semester_id) || {}
    return { ...a, courseName: course.name || '', semesterName: sem.name || '', courseDriveFolderId: course.drive_folder_id || '' }
  }), [rawAssignments, courseList, semList])

  // Stats
  const totalCount  = allItems.length
  const doneCount   = allItems.filter(a => a.status === 'Selesai').length
  const pendCount   = totalCount - doneCount
  const lateCount   = allItems.filter(a => a.status !== 'Selesai' && daysLeft(a.due_date) !== null && daysLeft(a.due_date) < 0).length
  const pct         = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

  // P0 urgent tasks
  const p0Tasks = allItems.filter(a => a.status !== 'Selesai' && getPriority(a) === 'P0')
    .sort((a, b) => (daysLeft(a.due_date) ?? 999) - (daysLeft(b.due_date) ?? 999))
  const topTask = p0Tasks[0] || null

  // Typewriter messages
  const twMessages = useMemo(() => {
    const pend = allItems.filter(a => a.status !== 'Selesai')
    const p0   = pend.filter(a => getPriority(a) === 'P0')
    const p1   = pend.filter(a => getPriority(a) === 'P1')
    const nearest = [...pend].sort((a, b) => (daysLeft(a.due_date) ?? 999) - (daysLeft(b.due_date) ?? 999))[0]
    const msgs = [`git status --tugas --active=${pend.length} --done=${doneCount}`]
    if (p0.length) msgs.push(`urgent-p0 (${p0.length}): ${p0.map(t => `${t.title} [${t.courseName}]`).join(', ')}`)
    else msgs.push('urgent-p0 (0): Semua tugas kritis sudah beres!')
    if (p1.length) msgs.push(`schedule-p1 (${p1.length}): ${p1.map(t => `${t.title} [${t.courseName}]`).join(', ')}`)
    if (nearest) msgs.push(`nearest-due: "${nearest.title}" (${nearest.courseName}) -> ${dueLabel(daysLeft(nearest.due_date))}`)
    return msgs
  }, [allItems, doneCount])

  // Filtered + sorted
  const filtered = useMemo(() => {
    const prio = { P0: 1, P1: 2, P2: 3 }
    return allItems.filter(a => {
      const course = courseList.find(c => c.id === a.course_id)
      if (filterSem && course?.semester_id !== filterSem) return false
      if (filterCourse && a.course_id !== filterCourse) return false
      if (filterPrio !== 'all' && getPriority(a) !== filterPrio) return false
      if (search) {
        const q = search.toLowerCase()
        if (!a.title?.toLowerCase().includes(q) && !a.courseName?.toLowerCase().includes(q)) return false
      }
      return true
    }).sort((a, b) => {
      if (a.status !== b.status) return a.status === 'Selesai' ? 1 : -1
      const pa = prio[getPriority(a)] || 3, pb = prio[getPriority(b)] || 3
      if (pa !== pb) return pa - pb
      return (daysLeft(a.due_date) ?? 999) - (daysLeft(b.due_date) ?? 999)
    })
  }, [allItems, filterSem, filterCourse, filterPrio, search, courseList])

  // Pie data
  const pieData = useMemo(() => {
    const pend = filtered.filter(a => a.status !== 'Selesai')
    if (pieMode === 'course') {
      const map = {}
      pend.forEach(a => { map[a.courseName || 'Lainnya'] = (map[a.courseName || 'Lainnya'] || 0) + 1 })
      return Object.entries(map).map(([name, value], i) => ({ name, value, fill: PIE_COLORS_COURSE[i % PIE_COLORS_COURSE.length] }))
    } else {
      return [
        { name: 'P0 • Urgent', value: pend.filter(a => getPriority(a) === 'P0').length, fill: '#F85149' },
        { name: 'P1 • High',   value: pend.filter(a => getPriority(a) === 'P1').length, fill: '#D29922' },
        { name: 'P2 • Medium', value: pend.filter(a => getPriority(a) === 'P2').length, fill: '#58A6FF' },
      ].filter(d => d.value > 0)
    }
  }, [filtered, pieMode])

  // Toggle status
  async function handleToggle(item) {
    if (!isAdmin) return
    const newStatus = item.status === 'Selesai' ? 'Belum' : 'Selesai'
    try { await adminApi.updateAssignment(item.id, { status: newStatus }); reload() }
    catch (e) { alert('Error: ' + e.message) }
  }

  // Save (add/edit)
  async function handleSave(form) {
    if (!form.course_id || !form.title?.trim()) return
    setSaving(true)
    try {
      if (modal?.data?.id) await adminApi.updateAssignment(modal.data.id, form)
      else await adminApi.createAssignment(form)
      reload(); setModal(null)
    } catch (e) { alert('Error: ' + e.message) }
    setSaving(false)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try { await adminApi.deleteAssignment(deleteTarget.id); reload() }
    catch (e) { alert('Error: ' + e.message) }
    setDeleteTarget(null)
  }

  // Urgent task total estimate
  const p0EstimateH = p0Tasks.length * 1.5

  // Matrix quadrants
  const q1 = filtered.filter(a => a.status !== 'Selesai' && getPriority(a) === 'P0')
  const q2 = filtered.filter(a => a.status !== 'Selesai' && getPriority(a) === 'P1')
  const q3 = filtered.filter(a => a.status !== 'Selesai' && getPriority(a) === 'P2')
  const q4 = filtered.filter(a => a.status === 'Selesai')

  const panelStyle = (borderColor) => ({
    padding: '14px 16px', borderRadius: 6,
    backgroundColor: '#161B22',
    border: `1px solid ${borderColor}`,
    display: 'flex', flexDirection: 'column', gap: 10,
  })

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── HEADER BANNER ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, paddingBottom: 20, borderBottom: '1px solid #30363D' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 6, backgroundColor: 'rgba(210,153,34,0.12)', border: '1px solid rgba(210,153,34,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiLayers size={15} style={{ color: '#D29922' }} />
            </div>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 20, fontWeight: 700, color: '#58A6FF' }}>daftar-tugas</span>
            <span style={{ padding: '2px 10px', borderRadius: 99, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, backgroundColor: 'rgba(210,153,34,0.12)', border: '1px solid rgba(210,153,34,0.3)', color: '#D29922' }}>
              {pendCount} open
            </span>
            {p0Tasks.length > 0 && (
              <span style={{ padding: '2px 10px', borderRadius: 99, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, backgroundColor: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', color: '#F85149', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F85149', animation: 'ping 1.5s infinite' }} />
                UAS MODE
              </span>
            )}
          </div>
          <p style={{ fontSize: 13, color: '#8B949E' }}>Pelacakan tugas kuliah, proyek kelompok, dan skala prioritas pengerjaan mingguan.</p>
          <Typewriter messages={twMessages} />
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <select value={filterSem} onChange={e => { setFilterSem(e.target.value); setFilterCourse('') }}
            style={{ padding: '7px 10px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', color: '#E6EDF3', fontSize: 12, outline: 'none', fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
            <option value="">Semua Semester</option>
            {semList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', color: '#E6EDF3', fontSize: 12, outline: 'none', fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
            <option value="">Semua Matkul</option>
            {(filterSem ? courseList.filter(c => c.semester_id === filterSem) : courseList).map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={filterPrio} onChange={e => setFilterPrio(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid rgba(210,153,34,0.4)', color: '#D29922', fontSize: 12, outline: 'none', fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
            <option value="all">Semua Prioritas</option>
            <option value="P0">&#128293; P0 - Urgent &amp; Penting</option>
            <option value="P1">&#9889; P1 - Penting (Jadwalkan)</option>
            <option value="P2">&#128204; P2 - Cicil / Normal</option>
          </select>
          {isAdmin && (
            <button onClick={() => setModal({ type: 'add' })} style={{ padding: '7px 14px', borderRadius: 6, backgroundColor: '#238636', color: '#fff', border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, transition: 'background-color 0.15s', fontFamily: 'JetBrains Mono, monospace' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2EA043'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#238636'}
            >
              <FiPlus size={13} /> + Tambah Tugas
            </button>
          )}
        </div>
      </div>

      {/* ── 4 KPI CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }} className="kpi-grid">
        <style>{`@media(min-width:768px){.kpi-grid{grid-template-columns:repeat(4,1fr)!important}}`}</style>
        <KpiCard label="Total Tugas"    value={totalCount} sub={`${courseList.length} Matkul`} color="#58A6FF" icon={FiLayers} iconColor="#58A6FF" />
        <KpiCard label="Selesai"        value={doneCount}  sub="+0 minggu ini" color="#3FB950" icon={FiCheckCircle} iconColor="#3FB950" />
        <KpiCard label="Terlambat"      value={lateCount}  sub="0% overdue &#10003;" color="#F85149" icon={FiAlertOctagon} iconColor="#F85149" />
        <KpiCard label="Belum Selesai"  value={pendCount}  sub={p0Tasks.length > 0 ? `${p0Tasks.length} Urgent` : 'Aman'} color="#E6EDF3" icon={FiClock} iconColor="#D29922" borderColor="rgba(210,153,34,0.3)" />
      </div>

      {/* ── PROGRESS BAR ── */}
      <div style={{ padding: '12px 16px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600, color: '#E6EDF3' }}>
            <FiTrendingUp size={14} style={{ color: '#3FB950' }} /> Progress Penyelesaian Semester
          </span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#3FB950' }}>{pct}% selesai</span>
        </div>
        <div style={{ width: '100%', height: 8, borderRadius: 99, backgroundColor: '#0D1117', border: '1px solid #30363D', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(to right, #58A6FF, #3FB950)', borderRadius: 99, transition: 'width 0.5s ease' }} />
        </div>
        <div style={{ display: 'flex', gap: 16, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#3FB950' }} /> Selesai: <strong style={{ color: '#E6EDF3' }}>{doneCount}</strong>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#30363D' }} /> Belum: <strong style={{ color: '#E6EDF3' }}>{pendCount}</strong>
          </span>
        </div>
      </div>

      {/* ── PIE CHART + PRIORITY RADAR ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }} className="analytics-grid">
        <style>{`@media(min-width:1024px){.analytics-grid{grid-template-columns:7fr 5fr!important}}`}</style>

        {/* PIE */}
        <div style={{ padding: '16px 18px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#E6EDF3', display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiPieChart size={13} style={{ color: '#58A6FF' }} /> Visualisasi Proporsi Tugas
              </p>
              <p style={{ fontSize: 11, color: '#8B949E', marginTop: 2 }}>Sebaran tugas aktif berdasarkan {pieMode === 'course' ? 'mata kuliah' : 'prioritas'}</p>
            </div>
            <div style={{ display: 'flex', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', padding: 3, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
              {['course', 'priority'].map(mode => (
                <button key={mode} onClick={() => setPieMode(mode)} style={{ padding: '4px 10px', borderRadius: 4, border: 'none', cursor: 'pointer', backgroundColor: pieMode === mode ? '#1C2128' : 'transparent', color: pieMode === mode ? '#E6EDF3' : '#8B949E', transition: 'all 0.15s' }}>
                  {mode === 'course' ? 'Per Matkul' : 'Per Prioritas'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'center' }}>
            {/* Donut */}
            <div style={{ position: 'relative', height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData.length ? pieData : [{ name: 'Kosong', value: 1, fill: '#30363D' }]} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
                    {(pieData.length ? pieData : [{ fill: '#30363D' }]).map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip content={<PieTip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
                <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 22, fontWeight: 700, color: '#E6EDF3', lineHeight: 1 }}>{pendCount}</p>
                <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B949E', textTransform: 'uppercase' }}>Belum</p>
              </div>
            </div>
            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {pieData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 10px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#E6EDF3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: d.fill, flexShrink: 0 }} />
                    {d.name}
                  </span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E', flexShrink: 0, marginLeft: 8 }}>
                    <strong style={{ color: '#E6EDF3' }}>{d.value}</strong> ({pendCount > 0 ? Math.round((d.value / pendCount) * 100) : 0}%)
                  </span>
                </div>
              ))}
              {pieData.length === 0 && <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E', textAlign: 'center', padding: '12px 0' }}>Semua tugas selesai!</p>}
            </div>
          </div>
        </div>

        {/* PRIORITY RADAR */}
        <div style={{
          padding: '14px 16px', borderRadius: 6, display: 'flex', flexDirection: 'column', gap: 12,
          backgroundColor: '#090D13',
          border: '1px solid rgba(248,81,73,0.4)',
          boxShadow: '0 0 20px rgba(248,81,73,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, color: '#F85149', display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiZap size={13} /> TOP PRIORITY RADAR (DO FIRST)
            </span>
            <span style={{ padding: '1px 8px', borderRadius: 4, backgroundColor: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', color: '#F85149', fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700 }}>
              {topTask ? `H-${Math.max(0, daysLeft(topTask.due_date) ?? 0)} Deadline` : 'Aman'}
            </span>
          </div>

          {topTask ? (
            <div style={{ padding: '12px 14px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
                <span style={{ color: '#58A6FF', fontWeight: 600 }}>{topTask.courseName}</span>
                <span style={{ color: '#F85149', fontWeight: 700 }}>&#9203; {dueLabel(daysLeft(topTask.due_date))}</span>
              </div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#E6EDF3' }}>{topTask.title}</p>
              {topTask.description && <p style={{ fontSize: 12, color: '#8B949E', lineHeight: 1.5 }}>{topTask.description.slice(0, 100)}{topTask.description.length > 100 ? '...' : ''}</p>}
              <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                <button onClick={() => setDetailItem(topTask)} style={{ padding: '6px 14px', borderRadius: 5, backgroundColor: '#58A6FF', color: '#0D1117', border: 'none', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                  Mulai Kerjakan
                </button>
                {isAdmin && (
                  <button onClick={() => handleToggle(topTask)} style={{ padding: '6px 14px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D', color: '#3FB950', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, cursor: 'pointer' }}>
                    &#10003; Tandai Selesai
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div style={{ padding: '20px 14px', textAlign: 'center' }}>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#3FB950' }}>&#10003; Tidak ada tugas kritis!</p>
              <p style={{ fontSize: 11, color: '#8B949E', marginTop: 4 }}>Semua P0 sudah selesai atau tidak ada deadline dekat.</p>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
            <span>Estimasi P0: <strong style={{ color: '#E6EDF3' }}>{p0EstimateH.toFixed(1)} jam</strong></span>
            <button onClick={() => setViewMode('matrix')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#58A6FF', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
              Buka Matriks &#8594;
            </button>
          </div>
        </div>
      </div>

      {/* ── VIEW SWITCHER + LIST/MATRIX ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8B949E' }}>
              Daftar &amp; Skala Prioritas Tugas
            </span>
            <span style={{ padding: '1px 8px', borderRadius: 99, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, backgroundColor: '#161B22', border: '1px solid #30363D', color: '#E6EDF3' }}>
              {filtered.length} items
            </span>
          </div>
          {/* Search */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari tugas, matkul..."
              style={{ padding: '6px 12px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', color: '#E6EDF3', fontSize: 12, outline: 'none', width: 200, fontFamily: 'JetBrains Mono, monospace' }}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'}
            />
            {/* Tab switcher */}
            <div style={{ display: 'flex', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', padding: 3, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
              <button onClick={() => setViewMode('list')} style={{ padding: '5px 12px', borderRadius: 4, border: 'none', cursor: 'pointer', backgroundColor: viewMode === 'list' ? '#1C2128' : 'transparent', color: viewMode === 'list' ? '#E6EDF3' : '#8B949E', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.15s' }}>
                <FiList size={12} style={{ color: '#58A6FF' }} /> Priority List
              </button>
              <button onClick={() => setViewMode('matrix')} style={{ padding: '5px 12px', borderRadius: 4, border: 'none', cursor: 'pointer', backgroundColor: viewMode === 'matrix' ? '#1C2128' : 'transparent', color: viewMode === 'matrix' ? '#E6EDF3' : '#8B949E', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.15s' }}>
                <FiGrid size={12} style={{ color: '#D29922' }} /> Eisenhower Matrix
              </button>
            </div>
          </div>
        </div>

        {/* LIST VIEW */}
        {viewMode === 'list' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '40px 24px', textAlign: 'center', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D' }}>
                <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#8B949E' }}>Tidak ada tugas yang cocok dengan filter.</p>
              </div>
            ) : filtered.map(item => (
              <TaskCard key={item.id} item={item} onToggle={handleToggle} onClick={setDetailItem} isAdmin={isAdmin} onEdit={i => setModal({ type: 'edit', data: i })} onDelete={setDeleteTarget} />
            ))}
          </div>
        )}

        {/* MATRIX VIEW */}
        {viewMode === 'matrix' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }} className="matrix-grid">
            <style>{`@media(min-width:768px){.matrix-grid{grid-template-columns:1fr 1fr!important}}`}</style>
            {[
              { title: '&#128293; Q1 &bull; URGENT &amp; PENTING (DO FIRST)', borderColor: 'rgba(248,81,73,0.4)', color: '#F85149', sub: 'Deadline &le; 3 Hari', items: q1 },
              { title: '&#9889; Q2 &bull; PENTING, BELUM MENDESAK (SCHEDULE)', borderColor: 'rgba(210,153,34,0.4)', color: '#D29922', sub: 'Deadline 4&ndash;10 Hari', items: q2 },
              { title: '&#128204; Q3 &bull; CICIL CEPAT / QUICK WINS', borderColor: 'rgba(88,166,255,0.4)', color: '#58A6FF', sub: 'Deadline &gt; 10 Hari', items: q3 },
              { title: '&#10003; Q4 &bull; SELESAI &amp; TERARSIP', borderColor: 'rgba(63,185,80,0.4)', color: '#3FB950', sub: 'Completed', items: q4 },
            ].map(quad => (
              <div key={quad.title} style={panelStyle(quad.borderColor)}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid #30363D' }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700, color: quad.color }} dangerouslySetInnerHTML={{ __html: quad.title }} />
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#8B949E' }} dangerouslySetInnerHTML={{ __html: quad.sub }} />
                </div>
                {quad.items.length === 0 ? (
                  <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
                    {quad.color === '#3FB950' ? 'Belum ada tugas selesai.' : 'Kosong &#8212; aman!'}
                  </p>
                ) : quad.items.map(item => (
                  <MatrixCard key={item.id} item={item} onToggle={handleToggle} onClick={setDetailItem} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── MODALS ── */}
      {detailItem && (
        <DetailModal item={detailItem} onClose={() => setDetailItem(null)} onToggle={item => { handleToggle(item); setDetailItem(null) }} />
      )}
      {modal && (
        <TaskFormModal
          data={modal.data}
          courses={courseList}
          onSave={handleSave}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}
      <AdminDeleteModal
        open={!!deleteTarget}
        title="Hapus Tugas"
        description={deleteTarget ? `Hapus "${deleteTarget.title}"?` : ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
