import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { FiSend, FiX, FiStopCircle, FiBookmark, FiChevronDown, FiMinus, FiPaperclip, FiFileText, FiMusic, FiImage, FiDownload, FiMic, FiSquare, FiLock, FiUploadCloud } from 'react-icons/fi'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { adminApi } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'
import { saveMinimizedSession, loadMinimizedSession, clearMinimizedSession } from '../components/AiFloatingButton'
import { saveSession, getSavedSession, clearActiveSession, saveActiveSession } from '../utils/aiSessions'

const API_BASE = import.meta.env.VITE_DOWNLOADER_API || 'https://telegrammediabot-production.up.railway.app'

/* ── Subset tool per mode untuk payload is_admin ── */
const TOOL_SUBSET = {
  materi: [
    'list_assignments', 'get_schedule', 'get_reading_progress', 'list_courses',
    'search_materials', 'search_notes', 'web_search', 'generate_image', 'get_media_info',
  ],
  literasi: [
    'get_reading_progress', 'list_courses', 'search_literature',
    'web_search', 'generate_image', 'get_media_info',
  ],
}

/* ── API Status Bar ──────────────────────────────────────────────────────── */
function ApiStatusBar({ apiBase }) {
  const [status, setStatus] = useState(null)
  useEffect(() => {
    fetch(`${apiBase}/ai/status`, { signal: AbortSignal.timeout(8000) })
      .then(r => r.json())
      .then(d => setStatus(d))
      .catch(() => setStatus(null))
  }, [apiBase])

  if (!status) return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ color: '#484F58' }}>●</span> Mengecek API...
    </span>
  )

  const llmLabel = status.llm === '9router' ? '9router' : status.llm === 'gemini' ? 'Gemini' : 'Unknown'
  const isReady  = status.ready

  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ color: isReady ? '#3FB950' : '#F85149' }}>
        {isReady ? '✓' : '✗'}
      </span>
      <span style={{ color: isReady ? '#3FB950' : '#F85149' }}>Ready</span>
      <span style={{ color: '#484F58' }}>–</span>
      <span style={{ color: '#8B949E' }}>{llmLabel}</span>
      {status.tavily && <><span style={{ color: '#484F58' }}>·</span><span style={{ color: '#8B949E' }}>Tavily ✓</span></>}
    </span>
  )
}

const AGENT_META = {
  materi: {
    icon: '🎓', name: 'Asisten Akademik', color: '#58A6FF',
    colorDim: 'rgba(88,166,255,0.1)', colorBorder: 'rgba(88,166,255,0.25)',
    hints: ['Jelaskan konsep ini', 'Buat soal latihan', 'Ringkas bab ini', 'Contoh penerapan nyata', 'Bandingkan metode A & B'],
    placeholder: 'Tanya tentang materi kuliah kamu...',
  },
  literasi: {
    icon: '📚', name: 'Asisten Literasi', color: '#BC8CFF',
    colorDim: 'rgba(188,140,255,0.1)', colorBorder: 'rgba(188,140,255,0.25)',
    hints: ['Gagasan utama buku ini', 'Bandingkan dengan buku lain', 'Rekomendasikan bacaan berikutnya', 'Analisis argumen penulis'],
    placeholder: 'Tanya tentang buku atau jurnal kamu...',
  },
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

/* ── Lampiran (gambar / PDF / audio) ───────────────────────────── */
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024
const ATTACHMENT_ACCEPT = 'image/*,application/pdf,audio/*'

function attachmentKind(mime) {
  if (!mime) return null
  if (mime === 'application/pdf') return 'pdf'
  if (mime.startsWith('image/')) return 'image'
  if (mime.startsWith('audio/')) return 'audio'
  return null
}

function formatBytes(n) {
  if (!n) return ''
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

function readAttachment(file) {
  return new Promise((resolve, reject) => {
    const mime = (file.type || '').toLowerCase()
    const kind = attachmentKind(mime)
    if (!kind) return reject(new Error('Hanya gambar, PDF, atau audio yang didukung.'))
    if (file.size > MAX_ATTACHMENT_BYTES) return reject(new Error('Ukuran file maksimal 10MB.'))

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file.'))
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      const data = dataUrl.split(',')[1] || ''
      if (!data) return reject(new Error('File kosong atau tidak terbaca.'))
      resolve({
        name: file.name,
        mime,
        kind,
        size: file.size,
        data,
        dataUrl,
        preview: kind === 'image' || kind === 'audio' ? dataUrl : null,
      })
    }
    reader.readAsDataURL(file)
  })
}

function AttachmentChip({ attachment, onRemove }) {
  if (!attachment) return null
  const label = attachment.name || (attachment.kind === 'pdf' ? 'Dokumen PDF' : 'Lampiran')
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', maxWidth: 320 }}>
      {attachment.kind === 'image' && attachment.dataUrl ? (
        <img src={attachment.dataUrl} alt={label} style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
      ) : attachment.kind === 'audio' ? (
        <span style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1C2128', borderRadius: 4, color: '#BC8CFF', flexShrink: 0 }}><FiMusic size={16} /></span>
      ) : (
        <span style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1C2128', borderRadius: 4, color: '#F85149', flexShrink: 0 }}><FiFileText size={16} /></span>
      )}
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: 11.5, color: '#E6EDF3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'JetBrains Mono, monospace' }}>{label}</p>
        <p style={{ fontSize: 10, color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>
          {attachment.kind === 'pdf' ? 'PDF' : attachment.kind === 'audio' ? 'Audio' : 'Gambar'} · {formatBytes(attachment.size)}
        </p>
      </div>
      {onRemove && (
        <button onClick={onRemove} title="Hapus lampiran" style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#8B949E', display: 'flex', flexShrink: 0 }}>
          <FiX size={13} />
        </button>
      )}
    </div>
  )
}

/* ── Session End Modal ─────────────────────────────────────────── */
function SessionEndModal({ summary, mode, onSaveNote, onDiscard, onClose, loading }) {
  const meta = AGENT_META[mode] || AGENT_META.materi
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 480, backgroundColor: '#161B22', border: '1px solid #30363D', borderRadius: 10, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', backgroundColor: '#1C2128', borderBottom: '1px solid #30363D', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>{meta.icon}</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: 700, color: '#E6EDF3' }}>Sesi Belajar Selesai</span>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#8B949E', display: 'flex' }}><FiX size={15} /></button>
        </div>
        <div style={{ padding: 18 }}>
          <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#484F58', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            Ringkasan Sesi — AI Generated
          </p>
          <div style={{ backgroundColor: '#0D1117', border: '1px solid #21262D', borderRadius: 6, padding: '12px 14px', fontSize: 12, color: '#8B949E', lineHeight: 1.7, marginBottom: 14, maxHeight: 200, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
            {loading ? (
              <span style={{ color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>Membuat ringkasan...</span>
            ) : summary}
          </div>
          <p style={{ fontSize: 11, color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>
            &#128190; Simpan ke Catatan? Akan muncul di halaman Catatan dengan tag otomatis.
          </p>
        </div>
        <div style={{ padding: '11px 18px', borderTop: '1px solid #21262D', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onDiscard} style={{ padding: '7px 14px', borderRadius: 6, border: '1px solid #30363D', background: 'none', color: '#8B949E', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
            Abaikan
          </button>
          <button onClick={onSaveNote} disabled={loading} style={{ padding: '7px 16px', borderRadius: 6, border: 'none', backgroundColor: '#238636', color: '#fff', fontSize: 12, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', opacity: loading ? 0.6 : 1 }}>
            &#128190; Simpan ke Catatan
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Password Confirm Modal ─────────────────────────────────────── */
function PasswordConfirmModal({ action, onConfirm, onClose }) {
  const [password, setPassword] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!password) return setError('Masukkan password admin')
    setChecking(true); setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Password salah')
      }
      onConfirm()
    } catch (err) {
      setError(err.message || 'Verifikasi gagal')
      setChecking(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2100, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 380, backgroundColor: '#161B22', border: '1px solid #30363D', borderRadius: 10, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', backgroundColor: '#1C2128', borderBottom: '1px solid #30363D', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiLock size={14} style={{ color: '#58A6FF' }} />
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: 700, color: '#E6EDF3' }}>Konfirmasi Password Admin</span>
          <button type="button" onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#8B949E', display: 'flex' }}><FiX size={15} /></button>
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ padding: '8px 10px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #21262D', fontSize: 12, color: '#8B949E' }}>
            <span style={{ color: '#58A6FF', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>⚡ {action.tool}</span>
            <p style={{ color: '#E6EDF3', marginTop: 4 }}>{action.summary}</p>
          </div>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Masukkan password admin..."
            style={{ width: '100%', padding: '9px 12px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', color: '#E6EDF3', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
          {error && <span style={{ fontSize: 11.5, color: '#F85149', fontFamily: 'JetBrains Mono, monospace' }}>✗ {error}</span>}
        </div>
        <div style={{ padding: '10px 16px', borderTop: '1px solid #21262D', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #30363D', background: 'none', color: '#8B949E', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
            Batal
          </button>
          <button type="submit" disabled={checking} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', backgroundColor: '#238636', color: '#fff', fontSize: 12, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', cursor: checking ? 'not-allowed' : 'pointer', opacity: checking ? 0.6 : 1 }}>
            {checking ? 'Memverifikasi...' : 'Jalankan Aksi'}
          </button>
        </div>
      </form>
    </div>
  )
}

/* ── Main Chat Page ─────────────────────────────────────────────── */
export default function AiChat() {
  const { mode = 'materi' } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const meta = AGENT_META[mode] || AGENT_META.materi

  // Restore sesi dari localStorage kalau ada yang di-minimize
  const _minimized = loadMinimizedSession()
  const _isRestore = _minimized?.mode === mode

  const [messages, setMessages]       = useState(
    _isRestore ? _minimized.messages : [
      { role: 'assistant', content: `Halo! Saya ${meta.name}. Saya sudah siap membantu. Ada yang ingin kamu tanyakan?`, ts: Date.now() }
    ]
  )
  const [input, setInput]             = useState('')
  const [loading, setLoading]         = useState(false)
  const [sessionTime, setSessionTime] = useState(_isRestore ? (_minimized.sessionTime || 0) : 0)
  const [showEnd, setShowEnd]         = useState(false)
  const [summary, setSummary]         = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [sessionCount, setSessionCount] = useState(_isRestore ? (_minimized.sessionCount || 0) : 0)
  const [restored, setRestored]       = useState(_isRestore)
  const [savedSessionId, setSavedSessionId] = useState(_minimized?.savedId || null)
  const [attachment, setAttachment]   = useState(null)
  const [attachError, setAttachError] = useState('')
  const [imageMode, setImageMode]     = useState(false)
  const [recording, setRecording]    = useState(false)
  const [confirmTarget, setConfirmTarget] = useState(null)
  const [actionFiles, setActionFiles]     = useState({})
  const [gisToken, setGisToken]           = useState(() => window._cachedDriveToken || '')

  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)
  const timerRef   = useRef(null)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const recordedChunksRef = useRef([])

  // Timer sesi
  useEffect(() => {
    timerRef.current = setInterval(() => setSessionTime(t => t + 1), 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Auto-save sesi ke localStorage (untuk minimize)
  // Lampiran & gambar hasil generate di-strip (tanpa base64) supaya tidak melebihi quota localStorage.
  useEffect(() => {
    if (sessionCount > 0) {
      const slim = messages.map(m => {
        const copy = { ...m }
        if (copy.attachment) {
          copy.attachment = { name: copy.attachment.name, mime: copy.attachment.mime, kind: copy.attachment.kind, size: copy.attachment.size }
        }
        if (copy.generatedImage) {
          copy.generatedImage = { prompt: copy.generatedImage.prompt, model: copy.generatedImage.model }
        }
        return copy
      })
      saveMinimizedSession(mode, slim, sessionTime, sessionCount)
      saveActiveSession(mode, slim, sessionTime, sessionCount, savedSessionId)
    }
  }, [messages, sessionTime, sessionCount, mode, savedSessionId])

  function handleMinimize() {
    saveMinimizedSession(mode, messages, sessionTime, sessionCount)
    saveActiveSession(mode, messages, sessionTime, sessionCount, savedSessionId)
    navigate(-1)
  }

  function handleSwitch() {
    // Simpan sesi saat ini sebelum ganti mode
    if (sessionCount > 0) {
      const id = saveSession(mode, messages, sessionTime, sessionCount, savedSessionId)
      setSavedSessionId(id)
      clearMinimizedSession()
    }
    navigate('/ai')
  }

  function formatTimer(s) {
    const m = Math.floor(s / 60), sec = s % 60
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  const getHistory = useCallback(() =>
    messages
      .filter(m => m.role !== 'system')
      .slice(-10)
      .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
  [messages])

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const att = await readAttachment(file)
      setAttachment(att)
      setAttachError('')
    } catch (err) {
      setAttachment(null)
      setAttachError(err.message)
    }
  }

  async function sendMessage(text) {
    if (loading) return
    const att = attachment
    const typed = (text || input).trim()
    const isSlashImg = /^\/gambar\s+/i.test(typed)
    const wantImage = (imageMode || isSlashImg) && !att
    const q = typed || (att ? 'Tolong jelaskan isi lampiran ini.' : '')
    if (!q) return
    setInput('')
    setAttachment(null)
    setAttachError('')

    const userMsg = {
      role: 'user',
      content: q,
      ts: Date.now(),
      attachment: att
        ? { name: att.name, mime: att.mime, kind: att.kind, size: att.size, dataUrl: att.dataUrl }
        : null,
    }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    setSessionCount(c => c + 1)

    try {
      if (wantImage) {
        const imgPrompt = isSlashImg ? typed.replace(/^\/gambar\s+/i, '').trim() : typed
        const res = await fetch(`${API_BASE}/ai/image`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: imgPrompt }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        const dataUrl = data.image_b64
          ? `data:${data.mime || 'image/png'};base64,${data.image_b64}`
          : (data.image_url || '')
        if (!dataUrl) throw new Error('Model tidak mengembalikan gambar.')

        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.revised_prompt ? `🎨 *${data.revised_prompt}*` : `🎨 Gambar dibuat untuk: "${imgPrompt}"`,
          generatedImage: { dataUrl, prompt: imgPrompt, model: data.image_model },
          ts: Date.now(),
        }])
        setLoading(false)
        return
      }

      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: typed,
          mode,
          history: getHistory(),
          is_admin: isAdmin && !imageMode && TOOL_SUBSET[mode]?.length > 0,
          ...(att ? { attachment: { mime: att.mime, data: att.data, name: att.name } } : {}),
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      const gen = data.generated_image
      const genUrl = gen?.image_b64
        ? `data:${gen.mime || 'image/png'};base64,${gen.image_b64}`
        : (gen?.image_url || '')

      const aiMsg = {
        role: 'assistant',
        content: data.answer || 'Maaf, tidak ada jawaban.',
        sources: data.sources || [],
        toolsUsed: data.tools_used || [],
        pendingActions: (data.pending_actions || []).map(a => ({ ...a, status: 'pending' })),
        mediaDownload: data.media_download || null,
        ...(genUrl ? { generatedImage: { dataUrl: genUrl, prompt: gen.prompt, model: gen.image_model } } : {}),
        ts: Date.now(),
      }
      setMessages(prev => [...prev, aiMsg])
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Maaf, terjadi kesalahan: ${e.message}. Pastikan API Railway aktif.`,
        ts: Date.now(),
      }])
    }
    setLoading(false)
  }

  function updateActionState(msgIdx, actionId, patch) {
    setMessages(prev => prev.map((m, idx) => idx !== msgIdx ? m : {
      ...m,
      pendingActions: (m.pendingActions || []).map(a => a.id === actionId ? { ...a, ...patch } : a),
    }))
  }

  function requestDriveToken(msgIdx, actionId) {
    if (!window.google?.accounts?.oauth2) {
      alert('Google Identity Services belum termuat. Refresh halaman.')
      return
    }
    let retried = false
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: '55856679506-u1606nt9se2pv3itspj6o6uhr6ghcsrn.apps.googleusercontent.com',
      scope: 'https://www.googleapis.com/auth/drive.file',
      hint: 'iirsalas9@gmail.com',
      callback: (r) => {
        if (r.access_token) {
          window._cachedDriveToken = r.access_token
          setGisToken(r.access_token)
          if (msgIdx !== undefined && actionId) updateActionState(msgIdx, actionId, { error: '' })
          return
        }
        if (r.error && !retried) {
          retried = true
          client.requestAccessToken({ prompt: 'select_account' })
          return
        }
        if (r.error && msgIdx !== undefined && actionId) {
          updateActionState(msgIdx, actionId, { error: `Google login gagal: ${r.error}` })
        }
      },
      error_callback: (err) => {
        if (msgIdx !== undefined && actionId) {
          updateActionState(msgIdx, actionId, { error: `Popup Google diblokir/gagal (${err?.type || 'unknown'}). Izinkan popup di browser HP.` })
        }
      },
    })
    client.requestAccessToken({ prompt: '' })
  }

  function requestConfirmAction(msgIdx, action) {
    if (!isAdmin) return
    if (action.target === 'drive_upload') {
      if (!actionFiles[action.id]) {
        updateActionState(msgIdx, action.id, { error: 'Pilih file dari komputer terlebih dahulu.' })
        return
      }
      if (!(gisToken || window._cachedDriveToken)) {
        updateActionState(msgIdx, action.id, { error: 'Klik "Sign in Google Drive" terlebih dahulu.' })
        return
      }
    }
    setConfirmTarget({ msgIdx, action })
  }

  async function executePendingAction(msgIdx, action) {
    if (!isAdmin) return
    updateActionState(msgIdx, action.id, { status: 'running', error: '' })
    try {
      if (action.target === 'drive_upload') {
        const file = actionFiles[action.id]
        const token = gisToken || window._cachedDriveToken
        if (!file) throw new Error('File belum dipilih')
        if (!token) throw new Error('Token Google Drive belum ada')
        const folderId = action.payload?.folder_drive_id || ''
        const metadata = {
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          ...(folderId ? { parents: [folderId] } : {}),
        }
        const form = new FormData()
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
        form.append('file', file)
        const upRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + token },
          body: form,
        })
        const driveFile = await upRes.json()
        if (!driveFile.id) throw new Error('Upload Drive gagal: ' + (driveFile.error?.message || JSON.stringify(driveFile)))

        const viewUrl = driveFile.webViewLink || `https://drive.google.com/file/d/${driveFile.id}/view`
        const linkRes = await fetch('/api/admin/upload', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...action.payload,
            file_name: file.name,
            mime_type: file.type || 'application/octet-stream',
            drive_file_id: driveFile.id,
            drive_view_url: viewUrl,
          }),
        })
        const linkBody = await linkRes.json().catch(() => ({}))
        if (!linkRes.ok || linkBody.error === true) {
          throw new Error(linkBody.message || `HTTP ${linkRes.status}`)
        }
        updateActionState(msgIdx, action.id, { status: 'done' })
        return
      }

      const url = action.target === 'railway'
        ? `${API_BASE}${action.endpoint}`
        : `/api${action.endpoint}`
      const res = await fetch(url, {
        method: action.method || 'POST',
        credentials: action.target === 'railway' ? 'omit' : 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action.payload || {}),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || body.error === true) {
        throw new Error(body.message || body.detail || `HTTP ${res.status}`)
      }
      updateActionState(msgIdx, action.id, { status: 'done' })
    } catch (e) {
      updateActionState(msgIdx, action.id, { status: 'error', error: e.message })
    }
  }

  function cancelPendingAction(msgIdx, actionId) {
    updateActionState(msgIdx, actionId, { status: 'cancelled' })
  }

  async function endSession() {
    setShowEnd(true)
    setSummaryLoading(true)
    try {
      const res = await fetch(`${API_BASE}/ai/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: getHistory(), mode }),
      })
      const data = await res.json()
      setSummary(data.summary || 'Gagal membuat ringkasan.')
    } catch (e) {
      setSummary('Gagal membuat ringkasan: ' + e.message)
    }
    setSummaryLoading(false)
  }

  async function saveToNotes() {
    if (!summary || !isAdmin) return
    try {
      const title = `Sesi AI (${meta.name}) — ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
      await adminApi.createNote({
        title,
        content: summary,
        tags: `ai-session,${mode},ringkasan`,
        is_published: false,
      })
      alert('Berhasil disimpan ke Catatan!')
    } catch (e) {
      alert('Gagal simpan: ' + e.message)
    }
    discardSession()
  }

  function discardSession() {
    setShowEnd(false)
    setSummary('')
    clearMinimizedSession()  // hapus sesi minimize
    setMessages([{ role: 'assistant', content: `Sesi selesai. Mau mulai sesi baru?`, ts: Date.now() }])
    setSessionTime(0)
    setSessionCount(0)
    setRestored(false)
    clearInterval(timerRef.current)
  }

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 100px)', minHeight: 500 }}>

      {/* Chat window */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRadius: 8, overflow: 'hidden', backgroundColor: '#161B22', border: '1px solid #30363D' }}>

        {/* Header */}
        <div style={{ padding: '10px 14px', backgroundColor: '#1C2128', borderBottom: '1px solid #30363D', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{ width: 32, height: 32, borderRadius: 7, backgroundColor: meta.colorDim, border: `1px solid ${meta.colorBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>
              {meta.icon}
            </div>
            <div>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#E6EDF3' }}>{meta.name}</p>
              <p style={{ fontSize: 11, color: '#3FB950', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#3FB950', animation: 'ping 2s infinite', display: 'inline-block' }} />
                Aktif &bull; {formatTimer(sessionTime)} &bull; {sessionCount} pertanyaan
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 7 }}>
            <button onClick={handleMinimize} title="Minimize — sesi tersimpan" style={{ padding: '4px 9px', borderRadius: 5, border: '1px solid #30363D', background: 'transparent', color: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <FiMinus size={11} /> Minimize
            </button>
            <button onClick={handleSwitch} style={{ padding: '4px 9px', borderRadius: 5, border: '1px solid #30363D', background: 'transparent', color: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
              <FiChevronDown size={11} /> Ganti
            </button>
            <button onClick={endSession} style={{ padding: '4px 9px', borderRadius: 5, border: '1px solid rgba(248,81,73,0.3)', background: 'transparent', color: '#F85149', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <FiStopCircle size={11} /> Akhiri Sesi
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Banner sesi dilanjutkan */}
          {restored && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', borderRadius: 6, backgroundColor: 'rgba(88,166,255,0.06)', border: '1px solid rgba(88,166,255,0.15)', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#8B949E' }}>
              <span>🔄 Sesi dilanjutkan · {sessionCount} pertanyaan · {formatTimer(sessionTime)}</span>
              <button onClick={() => setRestored(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#484F58', fontSize: 11 }}>✕</button>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, maxWidth: '85%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: msg.role === 'user' ? 10 : 13, backgroundColor: msg.role === 'user' ? 'rgba(63,185,80,0.1)' : meta.colorDim, border: `1px solid ${msg.role === 'user' ? 'rgba(63,185,80,0.2)' : meta.colorBorder}`, color: '#3FB950', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                {msg.role === 'user' ? 'SL' : meta.icon}
              </div>
              <div>
                <div style={{ padding: '10px 12px', borderRadius: msg.role === 'user' ? '8px 8px 2px 8px' : '8px 8px 8px 2px', backgroundColor: msg.role === 'user' ? 'rgba(88,166,255,0.08)' : '#1C2128', border: `1px solid ${msg.role === 'user' ? 'rgba(88,166,255,0.15)' : '#30363D'}`, fontSize: 13, color: '#E6EDF3', lineHeight: 1.6 }}>
                  {msg.role === 'user' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {msg.attachment?.kind === 'image' && msg.attachment.dataUrl && (
                        <img src={msg.attachment.dataUrl} alt={msg.attachment.name || 'Gambar'} style={{ maxWidth: 240, maxHeight: 200, objectFit: 'contain', borderRadius: 6, border: '1px solid #30363D', alignSelf: 'flex-start' }} />
                      )}
                      {msg.attachment?.kind === 'audio' && msg.attachment.dataUrl && (
                        <audio controls src={msg.attachment.dataUrl} style={{ maxWidth: 240, height: 34 }} />
                      )}
                      {msg.attachment && msg.attachment.kind !== 'image' && msg.attachment.kind !== 'audio' && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D', fontSize: 11, color: '#8B949E', fontFamily: 'JetBrains Mono, monospace', alignSelf: 'flex-start' }}>
                          <FiFileText size={12} /> {msg.attachment.name || 'Lampiran'}
                        </span>
                      )}
                      {msg.attachment && !msg.attachment.dataUrl && msg.attachment.kind === 'image' && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D', fontSize: 11, color: '#8B949E', fontFamily: 'JetBrains Mono, monospace', alignSelf: 'flex-start' }}>
                          🖼️ {msg.attachment.name || 'Gambar'}
                        </span>
                      )}
                      <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                    </div>
                  ) : (
                    <div className="ai-markdown">
                      {msg.generatedImage?.dataUrl && (
                        <div style={{ marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <img src={msg.generatedImage.dataUrl} alt={msg.generatedImage.prompt || 'Gambar AI'}
                            style={{ maxWidth: 340, width: '100%', borderRadius: 6, border: '1px solid #30363D', backgroundColor: '#0D1117' }} />
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <a href={msg.generatedImage.dataUrl} download={`salaskuliah-${msg.ts}.png`}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 9px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D', color: '#58A6FF', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', textDecoration: 'none' }}>
                              <FiDownload size={11} /> Download PNG
                            </a>
                            {msg.generatedImage.model && (
                              <span style={{ fontSize: 10, color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>
                                {msg.generatedImage.model}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      {msg.generatedImage && !msg.generatedImage.dataUrl && (
                        <p style={{ fontSize: 11, color: '#8B949E', fontFamily: 'JetBrains Mono, monospace', marginBottom: 6 }}>
                          🎨 [Gambar dibuat · {msg.generatedImage.model || 'AI'}]
                        </p>
                      )}
                      {msg.mediaDownload?.download_link && (
                        <div style={{ marginBottom: 8, padding: '8px 10px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, color: '#E6EDF3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{msg.mediaDownload.title || 'Media'}</span>
                          <a href={msg.mediaDownload.download_link} download
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 9px', borderRadius: 5, backgroundColor: '#238636', color: '#fff', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', textDecoration: 'none', flexShrink: 0 }}>
                            <FiDownload size={11} /> Download {(msg.mediaDownload.download_fmt || '').toUpperCase()}
                          </a>
                        </div>
                      )}
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >{msg.content}</ReactMarkdown>
                      {msg.pendingActions?.length > 0 && (
                        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {msg.pendingActions.map(act => (
                            <div key={act.id} style={{ padding: '9px 11px', borderRadius: 6, backgroundColor: '#0D1117', border: `1px solid ${act.status === 'done' ? '#238636' : act.status === 'error' ? '#F85149' : '#30363D'}` }}>
                              <p style={{ fontSize: 11, color: '#58A6FF', fontFamily: 'JetBrains Mono, monospace', marginBottom: 4 }}>
                                ⚡ {act.tool}
                              </p>
                              <p style={{ fontSize: 12.5, color: '#E6EDF3', marginBottom: 8 }}>{act.summary}</p>
                              {act.status === 'pending' && act.target === 'drive_upload' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
                                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                                    <label style={{ padding: '4px 10px', borderRadius: 5, border: '1px solid #30363D', backgroundColor: '#161B22', color: '#E6EDF3', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                      <FiUploadCloud size={12} /> {actionFiles[act.id]?.name || 'Pilih File...'}
                                      <input type="file" style={{ display: 'none' }} onChange={e => {
                                        const f = e.target.files?.[0]
                                        if (f) {
                                          setActionFiles(prev => ({ ...prev, [act.id]: f }))
                                          updateActionState(i, act.id, { error: '' })
                                        }
                                      }} />
                                    </label>
                                    {!(gisToken || window._cachedDriveToken) ? (
                                      <button type="button" onClick={() => requestDriveToken(i, act.id)}
                                        style={{ padding: '4px 10px', borderRadius: 5, border: '1px solid #58A6FF', backgroundColor: 'rgba(88,166,255,0.1)', color: '#58A6FF', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
                                        Sign in Google Drive
                                      </button>
                                    ) : (
                                      <span style={{ fontSize: 10.5, color: '#3FB950', fontFamily: 'JetBrains Mono, monospace' }}>✓ Drive siap</span>
                                    )}
                                  </div>
                                  {act.error && <span style={{ fontSize: 11, color: '#F85149', fontFamily: 'JetBrains Mono, monospace' }}>⚠ {act.error}</span>}
                                </div>
                              )}
                              {act.status === 'pending' && (
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <button onClick={() => requestConfirmAction(i, act)}
                                    style={{ padding: '4px 10px', borderRadius: 5, border: 'none', backgroundColor: '#238636', color: '#fff', fontSize: 11, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
                                    ✓ Konfirmasi & Jalankan
                                  </button>
                                  <button onClick={() => cancelPendingAction(i, act.id)}
                                    style={{ padding: '4px 10px', borderRadius: 5, border: '1px solid #30363D', background: 'transparent', color: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
                                    Batal
                                  </button>
                                </div>
                              )}
                              {act.status === 'running' && (
                                <span style={{ fontSize: 11, color: '#58A6FF', fontFamily: 'JetBrains Mono, monospace' }}>⏳ Menjalankan...</span>
                              )}
                              {act.status === 'done' && (
                                <span style={{ fontSize: 11, color: '#3FB950', fontFamily: 'JetBrains Mono, monospace' }}>✓ Berhasil dijalankan</span>
                              )}
                              {act.status === 'cancelled' && (
                                <span style={{ fontSize: 11, color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>✕ Dibatalkan</span>
                              )}
                              {act.status === 'error' && (
                                <span style={{ fontSize: 11, color: '#F85149', fontFamily: 'JetBrains Mono, monospace' }}>✗ Gagal: {act.error}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {(msg.sources?.length > 0 || msg.toolsUsed?.length > 0) && (
                  <div style={{ marginTop: 5, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {msg.toolsUsed?.map(t => (
                      <span key={`t-${t}`} style={{ padding: '2px 7px', borderRadius: 4, backgroundColor: '#0D1117', border: '1px solid #30363D', fontSize: 10, color: '#58A6FF', fontFamily: 'JetBrains Mono, monospace' }}>
                        🔧 {t}
                      </span>
                    ))}
                    {msg.sources?.map(s => (
                      <span key={s} style={{ padding: '2px 7px', borderRadius: 4, backgroundColor: '#0D1117', border: '1px solid #21262D', fontSize: 10, color: '#3FB950', fontFamily: 'JetBrains Mono, monospace' }}>
                        &#128204; {s}
                      </span>
                    ))}
                  </div>
                )}
                <p style={{ fontSize: 10, color: '#484F58', marginTop: 3, fontFamily: 'JetBrains Mono, monospace' }}>{formatTime(msg.ts)}</p>
              </div>
            </div>
          ))}

          {/* Thinking */}
          {loading && (
            <div style={{ display: 'flex', gap: 8, alignSelf: 'flex-start' }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, backgroundColor: meta.colorDim, border: `1px solid ${meta.colorBorder}` }}>{meta.icon}</div>
              <div style={{ padding: '10px 12px', borderRadius: '8px 8px 8px 2px', backgroundColor: '#1C2128', border: '1px solid #30363D', display: 'flex', alignItems: 'center', gap: 6 }}>
                {[0, 0.2, 0.4].map((d, i) => (
                  <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: meta.color, display: 'inline-block', animation: `blink 1.2s ${d}s infinite` }} />
                ))}
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#484F58', marginLeft: 4 }}>Mencari & memproses...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '10px 12px', borderTop: '1px solid #30363D', backgroundColor: '#161B22', display: 'flex', flexDirection: 'column', gap: 7, flexShrink: 0 }}>
          {/* Quick hints */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {meta.hints.map(h => (
              <button key={h} onClick={() => sendMessage(h)} style={{ padding: '3px 9px', borderRadius: 99, backgroundColor: '#0D1117', border: '1px solid #21262D', fontSize: 11, color: '#484F58', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#30363D'; e.currentTarget.style.color = '#8B949E' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#21262D'; e.currentTarget.style.color = '#484F58' }}>
                {h}
              </button>
            ))}
          </div>
          {(attachment || attachError) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {attachment && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AttachmentChip attachment={attachment} onRemove={() => setAttachment(null)} />
                  <span style={{ fontSize: 10, color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>siap dikirim</span>
                </div>
              )}
              {attachError && (
                <span style={{ fontSize: 11, color: '#F85149', fontFamily: 'JetBrains Mono, monospace' }}>⚠ {attachError}</span>
              )}
            </div>
          )}
          <div style={{ display: 'flex', gap: 7, alignItems: 'flex-end' }}>
            <input ref={fileInputRef} type="file" accept={ATTACHMENT_ACCEPT} onChange={handleFileChange} style={{ display: 'none' }} />
            <button onClick={() => fileInputRef.current?.click()} disabled={loading || imageMode} title="Lampirkan gambar, PDF, atau audio (maks 10MB)"
              style={{ width: 36, height: 36, borderRadius: 6, border: '1px solid #30363D', backgroundColor: attachment ? 'rgba(88,166,255,0.12)' : 'transparent', color: attachment ? meta.color : '#8B949E', cursor: loading || imageMode ? 'not-allowed' : 'pointer', opacity: imageMode ? 0.45 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
              <FiPaperclip size={15} />
            </button>
            <button onClick={() => { setImageMode(v => !v); setAttachment(null); setAttachError('') }} disabled={loading} title="Mode Buat Gambar (atau ketik /gambar <prompt>)"
              style={{ width: 36, height: 36, borderRadius: 6, border: `1px solid ${imageMode ? '#BC8CFF' : '#30363D'}`, backgroundColor: imageMode ? 'rgba(188,140,255,0.15)' : 'transparent', color: imageMode ? '#BC8CFF' : '#8B949E', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
              <FiImage size={15} />
            </button>
            <button onClick={async () => {
              if (recording) {
                mediaRecorderRef.current?.stop()
                setRecording(false)
                return
              }
              try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
                recordedChunksRef.current = []
                const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mpeg'
                const recorder = new MediaRecorder(stream, { mimeType })
                mediaRecorderRef.current = recorder
                recorder.ondataavailable = e => recordedChunksRef.current.push(e.data)
                recorder.onstop = () => {
                  const blob = new Blob(recordedChunksRef.current, { type: mimeType })
                  stream.getTracks().forEach(t => t.stop())
                  const reader = new FileReader()
                  reader.onload = () => {
                    const b64 = String(reader.result || '').split(',')[1] || ''
                    if (b64) setAttachment({ name: `rekaman-${Date.now()}.${mimeType.includes('mpeg') ? 'mp3' : 'webm'}`, mime: mimeType, kind: 'audio', size: blob.size, data: b64, dataUrl: reader.result })
                  }
                  reader.readAsDataURL(blob)
                }
                recorder.start()
                setRecording(true)
              } catch (err) {
                setAttachError('Mikrofon tidak diizinkan: ' + err.message)
              }
            }} disabled={loading} title="Rekam suara langsung dari mikrofon"
              style={{ width: 36, height: 36, borderRadius: 6, border: `1px solid ${recording ? '#F85149' : '#30363D'}`, backgroundColor: recording ? 'rgba(248,81,73,0.15)' : 'transparent', color: recording ? '#F85149' : '#8B949E', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
              {recording ? <FiSquare size={15} /> : <FiMic size={15} />}
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
              placeholder={imageMode ? 'Deskripsikan gambar yang ingin dibuat...' : `${meta.placeholder} (atau /gambar <prompt>)`}
              rows={2}
              style={{ flex: 1, padding: '9px 12px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', color: '#E6EDF3', fontSize: 13, outline: 'none', resize: 'none', fontFamily: 'inherit', lineHeight: 1.5, transition: 'border-color 0.15s' }}
              onFocus={e => e.target.style.borderColor = meta.color}
              onBlur={e => e.target.style.borderColor = '#30363D'}
            />
            <button onClick={() => sendMessage()} disabled={(!input.trim() && !attachment) || loading} style={{ width: 36, height: 36, borderRadius: 6, border: 'none', backgroundColor: (!input.trim() && !attachment) || loading ? '#1C2128' : meta.color, color: (!input.trim() && !attachment) || loading ? '#484F58' : '#0D1117', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
              <FiSend size={15} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#484F58', gap: 8, flexWrap: 'wrap' }}>
            <ApiStatusBar apiBase={API_BASE} />
            <span>Gambar/PDF/audio · maks 10MB &middot; 5 pesan terakhir dikirim</span>
          </div>
        </div>
      </div>

      {/* Session end modal */}
      {showEnd && (
        <SessionEndModal
          summary={summary}
          mode={mode}
          loading={summaryLoading}
          onSaveNote={saveToNotes}
          onDiscard={discardSession}
          onClose={() => setShowEnd(false)}
        />
      )}

      {/* Password confirmation modal */}
      {confirmTarget && (
        <PasswordConfirmModal
          action={confirmTarget.action}
          onClose={() => setConfirmTarget(null)}
          onConfirm={() => {
            const target = confirmTarget
            setConfirmTarget(null)
            executePendingAction(target.msgIdx, target.action)
          }}
        />
      )}

      <style>{`
        @keyframes blink { 0%,100%{opacity:0.3} 50%{opacity:1} }

        .ai-markdown { font-size: 13px; color: #E6EDF3; line-height: 1.7; }
        .ai-markdown p { margin: 0 0 8px 0; }
        .ai-markdown p:last-child { margin-bottom: 0; }
        .ai-markdown h1,.ai-markdown h2,.ai-markdown h3 {
          color: #E6EDF3; font-family: 'JetBrains Mono', monospace;
          margin: 12px 0 6px 0; font-size: 13px; font-weight: 700;
          border-bottom: 1px solid #21262D; padding-bottom: 4px;
        }
        .ai-markdown h3 { border-bottom: none; font-size: 12px; color: #8B949E; }
        .ai-markdown strong { color: #58A6FF; font-weight: 600; }
        .ai-markdown em { color: #BC8CFF; font-style: italic; }
        .ai-markdown ul,.ai-markdown ol { margin: 4px 0 8px 0; padding-left: 18px; }
        .ai-markdown li { margin-bottom: 3px; }
        .ai-markdown code {
          background: #0D1117; border: 1px solid #21262D;
          border-radius: 4px; padding: 1px 5px;
          font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #79C0FF;
        }
        .ai-markdown pre {
          background: #0D1117; border: 1px solid #21262D;
          border-radius: 6px; padding: 10px 12px; margin: 8px 0;
          overflow-x: auto;
        }
        .ai-markdown pre code {
          background: none; border: none; padding: 0;
          font-size: 12px; color: #E6EDF3; line-height: 1.6;
        }
        .ai-markdown blockquote {
          border-left: 3px solid #30363D; margin: 6px 0;
          padding: 4px 10px; color: #8B949E; font-style: italic;
        }
        .ai-markdown table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 12px; }
        .ai-markdown th,.ai-markdown td {
          border: 1px solid #21262D; padding: 5px 8px; text-align: left;
        }
        .ai-markdown th { background: #1C2128; color: #8B949E; font-weight: 600; }
        .ai-markdown hr { border: none; border-top: 1px solid #21262D; margin: 10px 0; }
        .ai-markdown a { color: #58A6FF; text-decoration: none; }
        .ai-markdown a:hover { text-decoration: underline; }

        /* KaTeX dark theme overrides */
        .ai-markdown .katex { font-size: 1em; color: #E6EDF3; }
        .ai-markdown .katex-display {
          margin: 10px 0; padding: 10px 14px;
          background: #0D1117; border: 1px solid #21262D;
          border-radius: 6px; overflow-x: auto;
        }
        .ai-markdown .katex-display .katex { color: #79C0FF; }
        .ai-markdown .katex .mord,.ai-markdown .katex .mbin,
        .ai-markdown .katex .mrel,.ai-markdown .katex .mop,
        .ai-markdown .katex .mopen,.ai-markdown .katex .mclose,
        .ai-markdown .katex .mpunct,.ai-markdown .katex .minner { color: #E6EDF3; }
        .ai-markdown .katex .mfrac .frac-line { border-color: #8B949E; }
        /* Inline math pill */
        .ai-markdown .katex:not(.katex-display .katex) {
          background: rgba(121,192,255,0.08); border-radius: 3px; padding: 1px 3px;
        }
      `}</style>
    </div>
  )
}
