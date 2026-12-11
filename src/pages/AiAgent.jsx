import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowRight, FiZap } from 'react-icons/fi'

const API_BASE = import.meta.env.VITE_DOWNLOADER_API || 'https://telegrammediabot-production.up.railway.app'

function hasActiveSession(mode) {
  try {
    const raw = sessionStorage.getItem('ai_session_' + mode)
    if (!raw) return false
    const data = JSON.parse(raw)
    return (data?.sessionCount || 0) > 0
  } catch { return false }
}

const AGENTS = [
  {
    id: 'materi',
    icon: 'ðŸŽ“',
    name: 'Asisten Akademik',
    color: '#58A6FF',
    colorDim: 'rgba(88,166,255,0.1)',
    colorBorder: 'rgba(88,166,255,0.25)',
    desc: 'Tanya tentang materi kuliah, slide dosen, modul praktikum, dan tugas. AI membaca dokumen dari Google Drive kamu.',
    features: [
      'Jawab dari materi kuliah spesifik',
      'Buat soal latihan otomatis',
      'Ringkas bab tertentu',
      'Web search kalau materi tidak ada',
      'Simpan ringkasan ke Catatan',
    ],
    ctaText: 'Mulai Sesi Belajar',
  },
  {
    id: 'literasi',
    icon: 'ðŸ“š',
    name: 'Asisten Literasi',
    color: '#BC8CFF',
    colorDim: 'rgba(188,140,255,0.1)',
    colorBorder: 'rgba(188,140,255,0.25)',
    desc: 'Eksplorasi buku reading tracker dan jurnal ilmiah kamu. Tanya gagasan, bandingkan perspektif, dapatkan rekomendasi.',
    features: [
      'Jawab berdasarkan buku yang kamu baca',
      'Bandingkan ide antar buku',
      'Rekomendasikan bacaan berikutnya',
      'Analisis jurnal dan paper',
      'Simpan insight ke Reading Journal',
    ],
    ctaText: 'Mulai Eksplorasi',
  },
]

export default function AiAgent() {
  const navigate = useNavigate()
  const [status, setStatus] = useState(null)
  const [loadingStatus, setLoadingStatus] = useState(false)

  async function checkStatus() {
    setLoadingStatus(true)
    try {
      const r = await fetch(`${API_BASE}/ai/status`)
      const d = await r.json()
      setStatus(d)
    } catch (e) {
      setStatus({ ready: false, error: e.message })
    }
    setLoadingStatus(false)
  }

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div style={{ paddingBottom: 20, borderBottom: '1px solid #30363d' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 28 }}>ðŸ¤–</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 22, fontWeight: 700, color: '#58A6FF' }}>
            ai-agent
          </span>
          <span style={{ padding: '1px 8px', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 700, backgroundColor: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', color: '#F85149' }}>
            BETA
          </span>
        </div>
        <p style={{ fontSize: 13, color: '#8B949E', maxWidth: 560 }}>
          Pilih asisten yang ingin kamu gunakan. Setiap asisten memiliki akses ke sumber yang berbeda dan dijawab berdasarkan dokumenmu.
        </p>
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={checkStatus} disabled={loadingStatus} style={{ padding: '4px 12px', borderRadius: 5, border: '1px solid #30363d', backgroundColor: 'transparent', color: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
            <FiZap size={11} /> {loadingStatus ? 'Memeriksa...' : 'Cek Status API'}
          </button>
          {status && (
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: status.ready ? '#3FB950' : '#F85149' }}>
              {status.ready ? `âœ“ Ready â€” Gemini ${status.gemini ? 'âœ“' : 'âœ—'} Â· Tavily ${status.tavily ? 'âœ“' : 'âœ—'}` : `âœ— ${status.error || 'Tidak tersedia'}`}
            </span>
          )}
        </div>
      </div>

      {/* Agent cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {AGENTS.map(agent => (
          <div
            key={agent.id}
            onClick={() => navigate(`/ai/${agent.id}`)}
            style={{
              padding: 24, borderRadius: 8, cursor: 'pointer',
              backgroundColor: '#161B22',
              border: `1px solid #30363D`,
              borderTop: `2px solid ${agent.color}`,
              transition: 'all 0.2s',
              display: 'flex', flexDirection: 'column', gap: 14,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = agent.color; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 20px rgba(0,0,0,0.3)` }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#30363D'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderTop = `2px solid ${agent.color}` }}
          >
            <div>
              <span style={{ fontSize: 32, display: 'block', marginBottom: 10 }}>{agent.icon}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <h2 style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 15, fontWeight: 700, color: agent.color }}>
                  {agent.name}
                </h2>
                {hasActiveSession(agent.id) && (
                  <span style={{ padding: '1px 7px', borderRadius: 4, fontSize: 10, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, backgroundColor: 'rgba(63,185,80,0.12)', border: '1px solid rgba(63,185,80,0.3)', color: '#3FB950', animation: 'ping 2s infinite' }}>
                    ● AKTIF
                  </span>
                )}
              </div>
              <p style={{ fontSize: 12, color: '#8B949E', lineHeight: 1.65 }}>{agent.desc}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {agent.features.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: '#8B949E' }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: agent.color, flexShrink: 0 }} />
                  {f}
                </div>
              ))}
            </div>

            <button style={{
              width: '100%', padding: '10px', borderRadius: 6, border: 'none',
              backgroundColor: agent.color, color: '#0D1117',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              fontFamily: 'JetBrains Mono, monospace',
            }}>
              {hasActiveSession(agent.id) ? '▶ Lanjutkan Sesi' : agent.ctaText} <FiArrowRight size={13} />
            </button>
          </div>
        ))}
      </div>

      {/* Info hemat token */}
      <div style={{ padding: '11px 14px', borderRadius: 6, backgroundColor: '#0D1117', border: '1px solid #21262D', display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: '#484F58', fontFamily: 'JetBrains Mono, monospace' }}>
        <span style={{ color: '#3FB950' }}>&#9889;</span>
        Token hemat: sliding window 5 pesan &middot; Ringkasan otomatis di akhir sesi &middot; History dihapus setelah selesai
      </div>
    </div>
  )
}

