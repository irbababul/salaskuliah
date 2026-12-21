import { useState, useRef } from 'react'
import { FiDownload, FiLink, FiMusic, FiVideo, FiImage, FiInfo, FiX, FiCheck, FiAlertCircle, FiClock } from 'react-icons/fi'
import DevHubPage from '../components/DevHubPage'

/* --- Config --------------------------------------------------- */
// URL API Railway — ganti setelah deploy
const API_BASE = import.meta.env.VITE_DOWNLOADER_API || 'https://telegrammediabot-production.up.railway.app'

/* --- Platform detector ---------------------------------------- */
function detectPlatform(url) {
  const u = url.toLowerCase()
  if (u.includes('tiktok.com') || u.includes('vt.tiktok')) return { name: 'TikTok',    icon: '🎵', color: '#E6EDF3' }
  if (u.includes('youtube.com') || u.includes('youtu.be')) return { name: 'YouTube',   icon: '▶️', color: '#F85149' }
  if (u.includes('instagram.com'))                         return { name: 'Instagram', icon: '📸', color: '#BC8CFF' }
  if (u.includes('twitter.com') || u.includes('x.com'))   return { name: 'Twitter/X',  icon: '𝕏',  color: '#58A6FF' }
  if (u.includes('facebook.com') || u.includes('fb.com')) return { name: 'Facebook',  icon: '📘', color: '#58A6FF' }
  if (u.includes('vimeo.com'))                             return { name: 'Vimeo',     icon: '🎬', color: '#3FB950' }
  if (/\.(jpg|jpeg|png|webp|gif)(\?|#|$)/i.test(u))       return { name: 'Gambar',    icon: '🖼️', color: '#3FB950' }
  if (url.startsWith('http'))                              return { name: 'Media',     icon: '🌐', color: '#8B949E' }
  return null
}

function formatDuration(s) {
  if (!s || s <= 0) return null
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  return h > 0 ? `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${m}:${String(sec).padStart(2,'0')}`
}

/* --- Video Info Card ------------------------------------------ */
function VideoInfoCard({ info, onDownload, loading }) {
  return (
    <div style={{ padding: '14px 16px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #3FB950', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        {info.thumbnail && (
          <img src={info.thumbnail} alt="thumbnail"
            style={{ width: 100, height: 60, objectFit: 'cover', borderRadius: 4, border: '1px solid #30363D', flexShrink: 0 }}
            onError={e => e.target.style.display = 'none'} />
        )}
        <div style={{ minWidth: 0, flex: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#E6EDF3', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {info.title}
          </p>
          {info.author && <p style={{ fontSize: 11, color: '#8B949E', marginTop: 3, fontFamily: 'JetBrains Mono, monospace' }}>&#128100; {info.author}</p>}
          <div style={{ display: 'flex', gap: 10, marginTop: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
            {info.duration > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiClock size={11}/> {formatDuration(info.duration)}</span>}
            <span style={{ padding: '1px 6px', borderRadius: 4, backgroundColor: 'rgba(88,166,255,0.1)', color: '#58A6FF', border: '1px solid rgba(88,166,255,0.2)', textTransform: 'uppercase', fontSize: 10, fontWeight: 700 }}>
              {info.platform}
            </span>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {!info.is_image && (
          <>
            <button onClick={() => onDownload('mp4')} disabled={loading}
              style={{ flex: 1, minWidth: 120, padding: '8px', borderRadius: 5, border: 'none', backgroundColor: '#238636', color: '#fff', fontSize: 12, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: loading ? 0.6 : 1, transition: 'background-color 0.15s' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = '#2EA043' }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = '#238636' }}
            >
              <FiVideo size={13}/> Download MP4
            </button>
            <button onClick={() => onDownload('mp3')} disabled={loading}
              style={{ flex: 1, minWidth: 120, padding: '8px', borderRadius: 5, border: '1px solid rgba(88,166,255,0.3)', backgroundColor: 'rgba(88,166,255,0.08)', color: '#58A6FF', fontSize: 12, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: loading ? 0.6 : 1, transition: 'all 0.15s' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(88,166,255,0.15)' }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(88,166,255,0.08)' }}
            >
              <FiMusic size={13}/> Download MP3
            </button>
          </>
        )}
        <button onClick={() => onDownload('image')} disabled={loading}
          style={{ flex: 1, minWidth: 120, padding: '8px', borderRadius: 5, border: '1px solid rgba(188,140,255,0.35)', backgroundColor: 'rgba(188,140,255,0.1)', color: '#BC8CFF', fontSize: 12, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: loading ? 0.6 : 1, transition: 'all 0.15s' }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(188,140,255,0.18)' }}
          onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(188,140,255,0.1)' }}
        >
          <FiImage size={13}/> {info.images_count > 1 ? `Download ${info.images_count} Gambar (ZIP)` : 'Download Gambar'}
        </button>
      </div>
    </div>
  )
}

/* --- History Item --------------------------------------------- */
function HistoryItem({ item, onRedownload }) {
  const plat = detectPlatform(item.url)
  return (
    <div style={{ padding: '10px 12px', borderRadius: 5, backgroundColor: '#0D1117', border: '1px solid #30363D', display: 'flex', alignItems: 'center', gap: 10 }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#58A6FF'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#30363D'}
    >
      <span style={{ fontSize: 16, flexShrink: 0 }}>{plat?.icon || '🎬'}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: '#E6EDF3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title || item.url}</p>
        <p style={{ fontSize: 11, color: '#8B949E', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>
          {item.format.toUpperCase()} &bull; {new Date(item.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
      <button onClick={() => onRedownload(item)} style={{ padding: '4px 9px', borderRadius: 4, border: '1px solid #30363D', backgroundColor: 'transparent', color: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', flexShrink: 0 }}>
        &#8635; Ulang
      </button>
    </div>
  )
}

/* --- Main Page ------------------------------------------------ */
export default function Tools() {
  const [url, setUrl]           = useState('')
  const [quality, setQuality]   = useState('best')
  const [fmt, setFmt]           = useState('mp4') // mp4 | mp3 | image
  const [phase, setPhase]       = useState('idle') // idle | fetching | ready | downloading | done | error
  const [info, setInfo]         = useState(null)
  const [errMsg, setErrMsg]     = useState('')
  const [progress, setProgress] = useState('')
  const [history, setHistory]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('sk_dl_history') || '[]') } catch { return [] }
  })
  const inputRef = useRef(null)

  const platform = detectPlatform(url)
  const isLoading = phase === 'fetching' || phase === 'downloading'

  function saveHistory(entry) {
    const updated = [entry, ...history].slice(0, 20)
    setHistory(updated)
    localStorage.setItem('sk_dl_history', JSON.stringify(updated))
  }

  async function handleFetchInfo() {
    if (!url.trim()) return
    setPhase('fetching')
    setErrMsg('')
    setInfo(null)
    try {
      const res = await fetch(`${API_BASE}/info?url=${encodeURIComponent(url.trim())}`)
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }
      const data = await res.json()
      setInfo(data)
      setPhase('ready')
    } catch (e) {
      setErrMsg(e.message || 'Gagal mengambil info video')
      setPhase('error')
    }
  }

  async function handleDownload(fmtOverride) {
    const targetUrl = url.trim()
    const effectiveFmt = fmtOverride || fmt
    setPhase('downloading')
    setProgress(`Menyiapkan ${fmt.toUpperCase()}...`)
    try {
      const params = new URLSearchParams({ url: targetUrl, format: effectiveFmt, quality })
      const res = await fetch(`${API_BASE}/download?${params}`)
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }
      // Ambil nama file dari header
      const disposition = res.headers.get('Content-Disposition') || ''
      const fnMatch = disposition.match(/filename="?([^";]+)"?/)
      const filename = fnMatch ? fnMatch[1] : `download.${effectiveFmt === 'image' ? 'jpg' : effectiveFmt}`
      const title = res.headers.get('X-Video-Title') || info?.title || targetUrl

      setProgress('Mengunduh file...')
      const blob = await res.blob()

      // Trigger download di browser
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(a.href)

      saveHistory({ url: targetUrl, title, format: effectiveFmt, ts: Date.now() })
      setPhase('done')
      setProgress('')
      setTimeout(() => setPhase('ready'), 3000)
    } catch (e) {
      setErrMsg(e.message || 'Gagal mendownload')
      setPhase('error')
      setProgress('')
    }
  }

  function handleReset() {
    setUrl('')
    setInfo(null)
    setPhase('idle')
    setErrMsg('')
    setProgress('')
    inputRef.current?.focus()
  }

  function handleRedownload(item) {
    setUrl(item.url)
    setInfo(null)
    setPhase('idle')
    setErrMsg('')
    setTimeout(() => handleFetchInfo(), 100)
  }

  const inp = {
    width: '100%', padding: '10px 14px', borderRadius: 6,
    backgroundColor: '#0D1117', border: '1px solid #30363D',
    color: '#E6EDF3', fontSize: 13, outline: 'none',
    fontFamily: 'JetBrains Mono, monospace', boxSizing: 'border-box',
    transition: 'border-color 0.15s',
  }

  return (
    <DevHubPage
      repo="media-downloader"
      icon={<span>&#127353;</span>}
      iconColor="#58A6FF"
      badge="TikTok &bull; YouTube &bull; IG"
      badgeColor="blue"
      description="Download video TikTok, YouTube, Instagram, dan lainnya sebagai MP4 atau MP3."
      terminal={`yt-dlp --format mp4 --quality ${quality} <url>`}
    >
      <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* -- Supported platforms -- */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { name: 'TikTok', icon: '🎵', color: '#E6EDF3' },
            { name: 'YouTube', icon: '▶️', color: '#F85149' },
            { name: 'Instagram', icon: '📸', color: '#BC8CFF' },
            { name: 'Twitter/X', icon: '𝕏', color: '#58A6FF' },
            { name: 'Facebook', icon: '📘', color: '#58A6FF' },
            { name: 'Vimeo', icon: '🎬', color: '#3FB950' },
          ].map(p => (
            <span key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 99, backgroundColor: '#161B22', border: '1px solid #30363D', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
              {p.icon} {p.name}
            </span>
          ))}
        </div>

        {/* -- Main downloader card -- */}
        <div style={{ padding: '20px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* URL Input */}
          <div>
            <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              URL Video
            </label>
            <div style={{ position: 'relative' }}>
              <FiLink size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8B949E', pointerEvents: 'none' }} />
              <input
                ref={inputRef}
                value={url}
                onChange={e => { setUrl(e.target.value); setPhase('idle'); setInfo(null); setErrMsg('') }}
                onKeyDown={e => e.key === 'Enter' && !isLoading && handleFetchInfo()}
                placeholder="https://www.tiktok.com/@user/video/... atau YouTube, Instagram, dll"
                style={{ ...inp, paddingLeft: 36, paddingRight: url ? 36 : 14 }}
                onFocus={e => e.target.style.borderColor = '#58A6FF'}
                onBlur={e => e.target.style.borderColor = '#30363D'}
              />
              {url && (
                <button onClick={handleReset} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8B949E', display: 'flex' }}>
                  <FiX size={14} />
                </button>
              )}
            </div>
            {/* Platform detected */}
            {platform && (
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: platform.color, marginTop: 5 }}>
                &#10003; Platform terdeteksi: {platform.icon} {platform.name}
              </p>
            )}
          </div>

          {/* Quality + Format */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 140 }}>
              <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Format
              </label>
              <select value={fmt} onChange={e => setFmt(e.target.value)} style={{ ...inp, padding: '9px 12px' }}>
                <option value="mp4">MP4 (video)</option>
                <option value="mp3">MP3 (audio)</option>
                <option value="image">Gambar / Thumbnail</option>
              </select>
            </div>
            <div style={{ flex: 1, minWidth: 140 }}>
              <label style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {fmt === 'mp3' ? 'Kualitas Audio' : 'Kualitas Video'}
              </label>
              <select value={quality} onChange={e => setQuality(e.target.value)} style={{ ...inp, padding: '9px 12px' }}>
                <option value="best">Best (default)</option>
                <option value="1080">1080p</option>
                <option value="720">720p</option>
                <option value="480">480p</option>
                <option value="360">360p</option>
                <option value="worst">Terendah</option>
              </select>
            </div>
          </div>

          {/* Action button */}
          <button
            onClick={handleFetchInfo}
            disabled={!url.trim() || isLoading}
            style={{
              width: '100%', padding: '10px', borderRadius: 5, border: 'none',
              backgroundColor: !url.trim() || isLoading ? '#161B22' : '#238636',
              color: !url.trim() || isLoading ? '#484F58' : '#fff',
              fontSize: 13, fontWeight: 600, cursor: !url.trim() || isLoading ? 'not-allowed' : 'pointer',
              border: `1px solid ${!url.trim() || isLoading ? '#30363D' : '#238636'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { if (url.trim() && !isLoading) e.currentTarget.style.backgroundColor = '#2EA043' }}
            onMouseLeave={e => { if (url.trim() && !isLoading) e.currentTarget.style.backgroundColor = '#238636' }}
          >
            {phase === 'fetching' ? (
              <><div style={{ width: 14, height: 14, border: '2px solid #8B949E', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Mengambil info...</>
            ) : (
              <><FiInfo size={14}/> Ambil Info Media</>
            )}
          </button>

          {/* Status messages */}
          {phase === 'downloading' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 5, backgroundColor: 'rgba(88,166,255,0.08)', border: '1px solid rgba(88,166,255,0.2)' }}>
              <div style={{ width: 14, height: 14, border: '2px solid #58A6FF', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#58A6FF' }}>{progress || 'Mengunduh...'}</span>
            </div>
          )}

          {phase === 'done' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 5, backgroundColor: 'rgba(63,185,80,0.08)', border: '1px solid rgba(63,185,80,0.2)' }}>
              <FiCheck size={14} style={{ color: '#3FB950', flexShrink: 0 }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#3FB950' }}>Download selesai! File tersimpan di folder Downloads.</span>
            </div>
          )}

          {phase === 'error' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 5, backgroundColor: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.2)' }}>
              <FiAlertCircle size={14} style={{ color: '#F85149', flexShrink: 0 }} />
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#F85149' }}>{errMsg}</span>
            </div>
          )}
        </div>

        {/* -- Video info + download buttons -- */}
        {info && phase !== 'idle' && (
          <VideoInfoCard info={info} onDownload={(f) => handleDownload(f)} loading={isLoading} />
        )}

        {/* -- API Status -- */}
        <div style={{ padding: '12px 16px', borderRadius: 6, backgroundColor: '#161B22', border: '1px solid #30363D', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#8B949E' }}>
            API Backend: <span style={{ color: '#58A6FF' }}>{API_BASE}</span>
          </span>
          <button
            onClick={async () => {
              try {
                const r = await fetch(`${API_BASE}/`)
                const d = await r.json()
                alert(`Status: ${d.status}\nffmpeg: ${d.ffmpeg ? 'tersedia' : 'tidak tersedia'}\nSupported: ${d.supported?.join(', ')}`)
              } catch (e) { alert('API tidak dapat dijangkau: ' + e.message) }
            }}
            style={{ padding: '4px 10px', borderRadius: 4, border: '1px solid #30363D', backgroundColor: 'transparent', color: '#8B949E', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, cursor: 'pointer' }}
          >
            Ping API
          </button>
        </div>

        {/* -- Riwayat download -- */}
        {history.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8B949E' }}>
                Riwayat Download ({history.length})
              </span>
              <button onClick={() => { setHistory([]); localStorage.removeItem('sk_dl_history') }}
                style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#F85149', background: 'none', border: 'none', cursor: 'pointer' }}>
                Hapus semua
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {history.map((item, i) => (
                <HistoryItem key={i} item={item} onRedownload={handleRedownload} />
              ))}
            </div>
          </div>
        )}

        {/* -- Info -- */}
        <div style={{ padding: '12px 16px', borderRadius: 6, backgroundColor: 'rgba(210,153,34,0.06)', border: '1px solid rgba(210,153,34,0.2)' }}>
          <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#D29922', marginBottom: 6 }}>&#9888; Catatan Penggunaan</p>
          <ul style={{ fontSize: 12, color: '#8B949E', lineHeight: 1.7, paddingLeft: 16 }}>
            <li>Video privat / membutuhkan login tidak bisa didownload</li>
            <li>Batas ukuran file: {50} MB per download</li>
            <li>Instagram: beberapa konten mungkin terblokir oleh platform</li>
            <li>Gunakan hanya untuk konten yang diizinkan pemiliknya</li>
          </ul>
        </div>

      </div>
    </DevHubPage>
  )
}
