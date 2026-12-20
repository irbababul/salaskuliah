/**
 * AdminAiSettings.jsx
 * Halaman admin untuk konfigurasi AI Agent:
 *  - System message (materi & literasi)
 *  - API key / model / base URL
 *  - Trigger re-index seluruh koleksi
 */
import { useState, useEffect } from 'react'
import { FiSave, FiRefreshCw, FiKey, FiCpu, FiMessageSquare, FiDatabase, FiZap, FiEye, FiEyeOff } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const API_BASE = import.meta.env.VITE_DOWNLOADER_API || 'https://telegrammediabot-production.up.railway.app'

function Section({ icon: Icon, title, children }) {
  return (
    <div style={{ backgroundColor: '#161B22', border: '1px solid #30363D', borderRadius: 8, overflow: 'hidden' }}>
      <div style={{ padding: '10px 16px', backgroundColor: '#1C2128', borderBottom: '1px solid #30363D', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Icon size={13} style={{ color: '#8B949E' }} />
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, color: '#8B949E', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{title}</span>
      </div>
      <div style={{ padding: 16 }}>{children}</div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontSize: 11, color: '#484F58', marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>{hint}</p>}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '8px 11px', borderRadius: 6,
  backgroundColor: '#0D1117', border: '1px solid #30363D',
  color: '#E6EDF3', fontSize: 13, outline: 'none', boxSizing: 'border-box',
  fontFamily: 'inherit', transition: 'border-color 0.15s',
}
const taStyle = { ...inputStyle, resize: 'vertical', lineHeight: 1.6 }

export default function AdminAiSettings() {
  const { isAdmin } = useAuth()
  const navigate    = useNavigate()

  const [settings, setSettings]   = useState(null)
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [indexing, setIndexing]   = useState('')
  const [status, setStatus]       = useState(null)
  const [showKey, setShowKey]     = useState(false)
  const [toast, setToast]         = useState('')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!isAdmin) { navigate('/'); return }
    fetchAll()
    // Auto-refresh status setiap 10 detik
    const interval = setInterval(fetchStatus, 10000)
    return () => clearInterval(interval)
  }, [isAdmin])

  async function fetchStatus() {
    try {
      const st = await fetch(`${API_BASE}/ai/status`).then(r => r.json())
      setStatus(st)
    } catch {}
  }

  async function handleRefreshStatus() {
    setRefreshing(true)
    await fetchStatus()
    setRefreshing(false)
  }

  async function fetchAll() {
    setLoading(true)
    try {
      const [s, st] = await Promise.all([
        fetch(`${API_BASE}/ai/settings`).then(r => r.json()),
        fetch(`${API_BASE}/ai/status`).then(r => r.json()),
      ])
      setSettings(s)
      setStatus(st)
    } catch (e) {
      setToast('Gagal memuat settings: ' + e.message)
    }
    setLoading(false)
  }

  function set(key, val) {
    setSettings(prev => ({ ...prev, [key]: val }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      const body = { ...settings }
      // Jangan kirim hint, hanya api_key asli jika diisi
      delete body.api_key_hint
      const res = await fetch(`${API_BASE}/ai/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (data.success) {
        setSettings(data.settings)
        setToast('✓ Settings berhasil disimpan')
      } else {
        setToast('Gagal simpan: ' + JSON.stringify(data))
      }
    } catch (e) {
      setToast('Error: ' + e.message)
    }
    setSaving(false)
    setTimeout(() => setToast(''), 3000)
  }

  async function handleIndex(mode) {
    setIndexing(mode)
    try {
      const res = await fetch(`${API_BASE}/ai/index`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, force: false }),
      })
      const data = await res.json()
      const counts = Object.entries(data.results || {})
        .map(([k, v]) => `${k}: ${v.chunks || 0} chunks`)
        .join(', ')
      setToast(`✓ Index selesai — ${counts}`)
      await fetchStatus()
    } catch (e) {
      setToast('Index error: ' + e.message)
    }
    setIndexing('')
    setTimeout(() => setToast(''), 5000)
  }

  async function handleReset(mode) {
    if (!window.confirm(`Reset & hapus semua data ChromaDB untuk "${mode}"?\nData akan diindex ulang dari awal setelahnya.`)) return
    setIndexing(`reset_${mode}`)
    try {
      // force: true → delete collection dulu, lalu index ulang
      const res = await fetch(`${API_BASE}/ai/index`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, force: true }),
      })
      const data = await res.json()
      const counts = Object.entries(data.results || {})
        .map(([k, v]) => `${k}: ${v.chunks || 0} chunks`)
        .join(', ')
      setToast(`✓ Reset & index ulang selesai — ${counts}`)
      // Clear embed cache di localStorage juga
      if (mode === 'materi' || mode === 'both') {
        localStorage.removeItem('ai_embedded_ids_v1')
      }
      await fetchStatus()
    } catch (e) {
      setToast('Reset error: ' + e.message)
    }
    setIndexing('')
    setTimeout(() => setToast(''), 5000)
  }

  if (!isAdmin) return null

  if (loading) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#484F58', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
      Memuat settings...
    </div>
  )

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14, borderBottom: '1px solid #30363D' }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: '#E6EDF3', display: 'flex', alignItems: 'center', gap: 8 }}>
            🤖 AI Agent Settings
          </h1>
          <p style={{ fontSize: 12, color: '#8B949E', marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
            Konfigurasi LLM, system message, dan vector store — tanpa perlu ke Railway
          </p>
        </div>
        <button onClick={handleSave} disabled={saving}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 6, backgroundColor: '#238636', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, opacity: saving ? 0.7 : 1 }}>
          <FiSave size={13} /> {saving ? 'Menyimpan...' : 'Simpan Semua'}
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ padding: '10px 14px', borderRadius: 6, backgroundColor: toast.startsWith('✓') ? 'rgba(35,134,54,0.15)' : 'rgba(248,81,73,0.1)', border: `1px solid ${toast.startsWith('✓') ? 'rgba(35,134,54,0.4)' : 'rgba(248,81,73,0.4)'}`, fontSize: 12, color: toast.startsWith('✓') ? '#3FB950' : '#F85149', fontFamily: 'JetBrains Mono, monospace' }}>
          {toast}
        </div>
      )}

      {/* Status bar */}
      {status && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { label: 'Status', value: status.ready ? '✓ Ready' : '✗ Not Ready', ok: status.ready },
            { label: 'LLM', value: status.llm || 'unknown', ok: status.llm !== 'none' },
            { label: 'Tavily', value: status.tavily ? '✓' : '✗', ok: status.tavily },
            { label: 'Materi', value: `${status.collections?.materi?.count || 0} chunks`, ok: (status.collections?.materi?.count || 0) > 0 },
            { label: 'Literasi', value: `${status.collections?.literasi?.count || 0} docs`, ok: (status.collections?.literasi?.count || 0) > 0 },
          ].map(({ label, value, ok }) => (
            <div key={label} style={{ padding: '5px 10px', borderRadius: 5, backgroundColor: '#0D1117', border: `1px solid ${ok ? 'rgba(63,185,80,0.3)' : '#30363D'}`, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
              <span style={{ color: '#484F58' }}>{label}: </span>
              <span style={{ color: ok ? '#3FB950' : '#F85149' }}>{value}</span>
            </div>
          ))}
          <button onClick={handleRefreshStatus} title="Refresh status"
            style={{ padding: '5px 9px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D', cursor: 'pointer', color: '#8B949E', display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
            <FiRefreshCw size={11} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      )}

      {/* LLM Config */}
      <Section icon={FiKey} title="LLM & API">
        <Field label="Model" hint="Nama model utama untuk chat teks / CRAG. Contoh: salas, gg, oc/deepseek-v4.1-flash-free">
          <input style={inputStyle} value={settings?.model || ''} onChange={e => set('model', e.target.value)}
            onFocus={e => e.target.style.borderColor = '#58A6FF'}
            onBlur={e => e.target.style.borderColor = '#30363D'} />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Field label="Vision Model (Lampiran)" hint="Dipakai otomatis saat user kirim gambar/PDF/audio (default: gg).">
            <input style={inputStyle} value={settings?.vision_model || ''} placeholder="gg" onChange={e => set('vision_model', e.target.value)}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
          </Field>
          <Field label="Image Gen Model" hint="Dipakai saat user buat gambar via 🎨 / /gambar (default: ag/gemini-4-neon).">
            <input style={inputStyle} value={settings?.image_model || ''} placeholder="ag/gemini-4-neon" onChange={e => set('image_model', e.target.value)}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
          </Field>
        </div>
        <Field label="Base URL" hint="URL endpoint 9router (atau router lain yang kompatibel OpenAI)">
          <input style={inputStyle} value={settings?.base_url || ''} onChange={e => set('base_url', e.target.value)}
            onFocus={e => e.target.style.borderColor = '#58A6FF'}
            onBlur={e => e.target.style.borderColor = '#30363D'} />
        </Field>
        <Field label="API Key" hint="Kosongkan untuk tidak mengubah. Disimpan di memory saja (reset saat Railway restart).">
          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              style={{ ...inputStyle, paddingRight: 36 }}
              placeholder={settings?.api_key_hint || 'sk-...' }
              value={settings?.api_key || ''}
              onChange={e => set('api_key', e.target.value)}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'}
            />
            <button onClick={() => setShowKey(v => !v)}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#484F58', display: 'flex' }}>
              {showKey ? <FiEyeOff size={14} /> : <FiEye size={14} />}
            </button>
          </div>
        </Field>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Field label="Relevance Threshold" hint="0.0–1.0. Makin tinggi makin ketat seleksi dokumen.">
            <input type="number" min="0" max="1" step="0.05" style={{ ...inputStyle, width: 100 }}
              value={settings?.relevance_threshold ?? 0.5}
              onChange={e => set('relevance_threshold', parseFloat(e.target.value))}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
          </Field>
          <Field label="Max History" hint="Jumlah pesan history yang dikirim ke LLM.">
            <input type="number" min="1" max="20" style={{ ...inputStyle, width: 80 }}
              value={settings?.max_history ?? 5}
              onChange={e => set('max_history', parseInt(e.target.value))}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
          </Field>
          <Field label="Top-K Docs" hint="Jumlah dokumen diambil dari ChromaDB per query.">
            <input type="number" min="1" max="20" style={{ ...inputStyle, width: 80 }}
              value={settings?.top_k ?? 5}
              onChange={e => set('top_k', parseInt(e.target.value))}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
          </Field>
          <Field label="Max Tokens" hint="Panjang maksimal jawaban AI. Naikan jika sering terpotong (default 4096).">
            <input type="number" min="512" max="8192" step="256" style={{ ...inputStyle, width: 90 }}
              value={settings?.max_tokens ?? 4096}
              onChange={e => set('max_tokens', parseInt(e.target.value))}
              onFocus={e => e.target.style.borderColor = '#58A6FF'}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
          </Field>
        </div>
      </Section>

      {/* System Messages */}
      <Section icon={FiMessageSquare} title="System Messages">
        <Field label="Mode Materi Kuliah" hint="Instruksi AI untuk chat mode materi. Markdown diizinkan dalam jawaban.">
          <textarea rows={6} style={taStyle}
            value={settings?.system_materi || ''}
            onChange={e => set('system_materi', e.target.value)}
            onFocus={e => e.target.style.borderColor = '#58A6FF'}
            onBlur={e => e.target.style.borderColor = '#30363D'} />
        </Field>
        <Field label="Mode Literasi / Buku" hint="Instruksi AI untuk chat mode literasi dan buku.">
          <textarea rows={6} style={taStyle}
            value={settings?.system_literasi || ''}
            onChange={e => set('system_literasi', e.target.value)}
            onFocus={e => e.target.style.borderColor = '#58A6FF'}
            onBlur={e => e.target.style.borderColor = '#30363D'} />
        </Field>
      </Section>

      {/* Vector Store / Index */}
      <Section icon={FiDatabase} title="Vector Store — Re-index">
        <p style={{ fontSize: 12, color: '#8B949E', marginBottom: 14, lineHeight: 1.6 }}>
          Trigger indexing ulang data ke ChromaDB. Gunakan ini setelah menambah materi, buku, atau jurnal baru.
          <br /><span style={{ color: '#484F58' }}>Catatan: data di ChromaDB di-reset tiap Railway restart — indexing otomatis dijalankan saat startup.</span>
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { mode: 'materi',   label: '📚 Index Materi', color: '#58A6FF' },
            { mode: 'literasi', label: '📖 Index Literasi', color: '#BC8CFF' },
            { mode: 'both',     label: '⚡ Index Semua', color: '#3FB950' },
          ].map(({ mode, label, color }) => (
            <button key={mode} onClick={() => handleIndex(mode)} disabled={!!indexing}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 6, backgroundColor: `${color}18`, color, border: `1px solid ${color}40`, cursor: 'pointer', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, opacity: indexing ? 0.6 : 1, transition: 'all 0.15s' }}>
              <FiRefreshCw size={12} style={{ animation: indexing === mode ? 'spin 1s linear infinite' : 'none' }} />
              {indexing === mode ? 'Indexing...' : label}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #21262D' }}>
          <p style={{ fontSize: 11, color: '#484F58', marginBottom: 10, fontFamily: 'JetBrains Mono, monospace' }}>
            ⚠️ Reset akan <strong style={{ color: '#F85149' }}>menghapus semua data</strong> di ChromaDB lalu index ulang dari awal.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              { mode: 'materi',   label: '🗑️ Reset Materi' },
              { mode: 'literasi', label: '🗑️ Reset Literasi' },
              { mode: 'both',     label: '🗑️ Reset Semua' },
            ].map(({ mode, label }) => (
              <button key={mode} onClick={() => handleReset(mode)} disabled={!!indexing}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 13px', borderRadius: 6, backgroundColor: 'rgba(248,81,73,0.08)', color: '#F85149', border: '1px solid rgba(248,81,73,0.25)', cursor: 'pointer', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, opacity: indexing ? 0.6 : 1 }}>
                <FiRefreshCw size={12} style={{ animation: indexing === `reset_${mode}` ? 'spin 1s linear infinite' : 'none' }} />
                {indexing === `reset_${mode}` ? 'Mereset...' : label}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        input:focus, textarea:focus { border-color: #58A6FF !important; outline: none; }
      `}</style>
    </div>
  )
}
