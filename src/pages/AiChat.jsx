import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSend, FiX, FiStopCircle, FiBookmark, FiChevronDown } from 'react-icons/fi'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { adminApi } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

const API_BASE = import.meta.env.VITE_DOWNLOADER_API || 'https://telegrammediabot-production.up.railway.app'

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

/* ── Main Chat Page ─────────────────────────────────────────────── */
export default function AiChat() {
  const { mode = 'materi' } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const meta = AGENT_META[mode] || AGENT_META.materi

  const [messages, setMessages]       = useState([
    { role: 'assistant', content: `Halo! Saya ${meta.name}. Saya sudah siap membantu. Ada yang ingin kamu tanyakan?`, ts: Date.now() }
  ])
  const [input, setInput]             = useState('')
  const [loading, setLoading]         = useState(false)
  const [sessionTime, setSessionTime] = useState(0)
  const [showEnd, setShowEnd]         = useState(false)
  const [summary, setSummary]         = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [sessionCount, setSessionCount] = useState(0)

  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)
  const timerRef   = useRef(null)

  // Timer sesi
  useEffect(() => {
    timerRef.current = setInterval(() => setSessionTime(t => t + 1), 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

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

  async function sendMessage(text) {
    const q = (text || input).trim()
    if (!q || loading) return
    setInput('')

    const userMsg = { role: 'user', content: q, ts: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    setSessionCount(c => c + 1)

    // Tambah placeholder pesan AI untuk streaming
    setMessages(prev => [...prev, { role: 'assistant', content: '', sources: [], ts: Date.now(), streaming: true, status: '🔍 Mencari di dokumen...' }])

    try {
      const res = await fetch(`${API_BASE}/ai/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, mode, history: getHistory() }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullContent = ''
      let sources = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop()

        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          const dataStr = line.slice(5).trim()
          if (!dataStr) continue
          try {
            const event = JSON.parse(dataStr)
            if (event.type === 'token') {
              fullContent += event.content
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { ...updated[updated.length - 1], content: fullContent, streaming: true, status: '' }
                return updated
              })
            } else if (event.type === 'progress') {
              // Update status sementara selama pipeline berjalan
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { ...updated[updated.length - 1], status: event.message }
                return updated
              })
            } else if (event.type === 'sources') {
              sources = event.sources || []
            } else if (event.type === 'done') {
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { ...updated[updated.length - 1], content: fullContent || 'Tidak ada jawaban.', sources, streaming: false }
                return updated
              })
            } else if (event.type === 'error') {
              setMessages(prev => {
                const updated = [...prev]
                updated[updated.length - 1] = { ...updated[updated.length - 1], content: `Maaf, terjadi kesalahan: ${event.message}`, streaming: false }
                return updated
              })
            }
          } catch {}
        }
      }

      // Fallback kalau stream selesai tanpa event done
      setMessages(prev => {
        const last = prev[prev.length - 1]
        if (last?.streaming) {
          const updated = [...prev]
          updated[updated.length - 1] = { ...last, sources, streaming: false }
          return updated
        }
        return prev
      })

    } catch (e) {
      setMessages(prev => {
        const updated = [...prev]
        const last = updated[updated.length - 1]
        if (last?.streaming || last?.content === '') {
          updated[updated.length - 1] = { ...last, content: `Maaf, terjadi kesalahan: ${e.message}`, streaming: false }
        } else {
          updated.push({ role: 'assistant', content: `Maaf, terjadi kesalahan: ${e.message}`, ts: Date.now() })
        }
        return updated
      })
    }
    setLoading(false)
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
    setMessages([{ role: 'assistant', content: `Sesi selesai. Mau mulai sesi baru?`, ts: Date.now() }])
    setSessionTime(0)
    setSessionCount(0)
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
            <button onClick={() => navigate('/ai')} style={{ padding: '4px 9px', borderRadius: 5, border: '1px solid #30363D', background: 'transparent', color: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer' }}>
              <FiChevronDown size={11} /> Ganti
            </button>
            <button onClick={endSession} style={{ padding: '4px 9px', borderRadius: 5, border: '1px solid rgba(248,81,73,0.3)', background: 'transparent', color: '#F85149', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <FiStopCircle size={11} /> Akhiri Sesi
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, maxWidth: '85%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: msg.role === 'user' ? 10 : 13, backgroundColor: msg.role === 'user' ? 'rgba(63,185,80,0.1)' : meta.colorDim, border: `1px solid ${msg.role === 'user' ? 'rgba(63,185,80,0.2)' : meta.colorBorder}`, color: '#3FB950', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                {msg.role === 'user' ? 'SL' : meta.icon}
              </div>
              <div>
                <div style={{ padding: '10px 12px', borderRadius: msg.role === 'user' ? '8px 8px 2px 8px' : '8px 8px 8px 2px', backgroundColor: msg.role === 'user' ? 'rgba(88,166,255,0.08)' : '#1C2128', border: `1px solid ${msg.role === 'user' ? 'rgba(88,166,255,0.15)' : '#30363D'}`, fontSize: 13, color: '#E6EDF3', lineHeight: 1.6 }}>
                  {msg.role === 'user' ? (
                    <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                  ) : (
                    <div className="ai-markdown">
                      {/* Status progress — tampil selama belum ada konten */}
                      {msg.streaming && !msg.content && msg.status && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#484F58', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
                          <span style={{ display: 'flex', gap: 3 }}>
                            {[0, 0.15, 0.3].map((d, i) => (
                              <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: meta.color, display: 'inline-block', animation: `blink 1.2s ${d}s infinite` }} />
                            ))}
                          </span>
                          {msg.status}
                        </div>
                      )}
                      {/* Konten streaming */}
                      {msg.content && (
                        <>
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                          >{msg.content}</ReactMarkdown>
                          {msg.streaming && <span className="stream-cursor" />}
                        </>
                      )}
                    </div>
                  )}
                </div>
                {msg.sources?.length > 0 && (
                  <div style={{ marginTop: 5, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {msg.sources.map(s => (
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

          {/* Thinking indicator — hanya tampil kalau belum ada placeholder streaming sama sekali */}
          {loading && messages[messages.length - 1]?.role !== 'assistant' && (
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
          <div style={{ display: 'flex', gap: 7, alignItems: 'flex-end' }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
              placeholder={meta.placeholder}
              rows={2}
              style={{ flex: 1, padding: '9px 12px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #30363D', color: '#E6EDF3', fontSize: 13, outline: 'none', resize: 'none', fontFamily: 'inherit', lineHeight: 1.5, transition: 'border-color 0.15s' }}
              onFocus={e => e.target.style.borderColor = meta.color}
              onBlur={e => e.target.style.borderColor = '#30363D'}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading} style={{ width: 36, height: 36, borderRadius: 6, border: 'none', backgroundColor: !input.trim() || loading ? '#1C2128' : meta.color, color: !input.trim() || loading ? '#484F58' : '#0D1117', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
              <FiSend size={15} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#484F58' }}>
            <ApiStatusBar apiBase={API_BASE} />
            <span>5 pesan terakhir dikirim &middot; Hemat token</span>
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

      <style>{`
        @keyframes blink { 0%,100%{opacity:0.3} 50%{opacity:1} }
        @keyframes cursor-blink { 0%,100%{opacity:1} 50%{opacity:0} }

        .stream-cursor {
          display: inline-block; width: 2px; height: 14px;
          background: #58A6FF; margin-left: 2px; vertical-align: middle;
          animation: cursor-blink 0.7s infinite;
        }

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
