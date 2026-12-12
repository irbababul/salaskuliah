/**
 * aiSessions.js — Manajemen sesi AI tersimpan di localStorage
 *
 * Setiap sesi tersimpan sebagai object:
 * { id, mode, title, messages, sessionCount, sessionTime, savedAt }
 *
 * Sesi aktif (sedang dibuka) TERPISAH dari sesi tersimpan —
 * history sesi tersimpan TIDAK dikirim ke LLM saat sesi baru dimulai.
 */

const SAVED_KEY    = 'ai_saved_sessions_v1'   // daftar sesi tersimpan
const ACTIVE_KEY   = 'ai_active_session_v1'   // sesi sedang aktif (minimize)
const MAX_SESSIONS = 20                        // max sesi tersimpan

// ── Helpers ───────────────────────────────────────────────────────────────────

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function getTitle(messages) {
  // Ambil pertanyaan user pertama sebagai judul
  const first = messages.find(m => m.role === 'user')
  if (!first) return 'Sesi baru'
  return first.content.slice(0, 50) + (first.content.length > 50 ? '...' : '')
}

// ── Saved Sessions (daftar sesi tersimpan) ────────────────────────────────────

export function getSavedSessions() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]')
  } catch { return [] }
}

export function getSavedSession(id) {
  return getSavedSessions().find(s => s.id === id) || null
}

export function saveSession(mode, messages, sessionTime, sessionCount, existingId = null) {
  if (!messages || sessionCount < 1) return null

  const sessions = getSavedSessions()
  const id       = existingId || genId()
  const title    = getTitle(messages)
  const session  = { id, mode, title, messages, sessionTime, sessionCount, savedAt: Date.now() }

  const idx = sessions.findIndex(s => s.id === id)
  if (idx >= 0) {
    sessions[idx] = session          // update existing
  } else {
    sessions.unshift(session)        // tambah di depan
    if (sessions.length > MAX_SESSIONS) sessions.pop()  // buang yang paling lama
  }

  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(sessions))
  } catch {}

  return id
}

export function deleteSavedSession(id) {
  const sessions = getSavedSessions().filter(s => s.id !== id)
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(sessions))
  } catch {}
}

export function clearAllSavedSessions() {
  localStorage.removeItem(SAVED_KEY)
}

// ── Active Session (minimize/restore) ────────────────────────────────────────

export function saveActiveSession(mode, messages, sessionTime, sessionCount, savedId = null) {
  try {
    localStorage.setItem(ACTIVE_KEY, JSON.stringify({
      mode, messages, sessionTime, sessionCount, savedId,
      savedAt: Date.now(),
    }))
  } catch {}
}

export function loadActiveSession() {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    // Expire setelah 24 jam
    if (Date.now() - data.savedAt > 24 * 60 * 60 * 1000) {
      clearActiveSession()
      return null
    }
    return data
  } catch { return null }
}

export function clearActiveSession() {
  localStorage.removeItem(ACTIVE_KEY)
}

export function hasActiveSession() {
  return !!loadActiveSession()
}

export function formatSessionDate(ts) {
  const d   = new Date(ts)
  const now = new Date()
  const diff = now - d

  if (diff < 60_000)           return 'Baru saja'
  if (diff < 3_600_000)        return `${Math.floor(diff / 60_000)} menit lalu`
  if (diff < 86_400_000)       return `${Math.floor(diff / 3_600_000)} jam lalu`
  if (diff < 7 * 86_400_000)   return `${Math.floor(diff / 86_400_000)} hari lalu`
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
