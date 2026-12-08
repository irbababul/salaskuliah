import { createContext, useContext, useEffect, useRef } from 'react'
import { useReadingStore } from './useReadingStore'
import { api, adminApi } from '../utils/api'

const ReadingContext = createContext(null)

export function ReadingProvider({ children }) {
  const store = useReadingStore()
  const loadedRef = useRef(false)

  useEffect(() => {
    if (loadedRef.current) return
    loadedRef.current = true

    async function sync() {
      try {
        // Gunakan endpoint PUBLIC (tidak butuh login admin) untuk READ
        const [bRes, sRes, jRes, gRes] = await Promise.all([
          api.getReadingBooks().catch(() => ({ data: [] })),
          api.getReadingSessions().catch(() => ({ data: [] })),
          api.getReadingJournals().catch(() => ({ data: [] })),
          api.getReadingGoals().catch(() => ({ data: {} })),
        ])

        const sheetsHasBooks    = bRes.data?.length > 0
        const sheetsHasSessions = sRes.data?.length > 0
        const sheetsHasJournals = jRes.data?.length > 0
        const sheetsHasGoals    = gRes.data && Object.keys(gRes.data).length > 0

        // ── PULL: Sheets → localStorage (prioritas Sheets) ──
        if (sheetsHasBooks)    store.setBooks(bRes.data)
        if (sheetsHasSessions) store.setSessions(sRes.data)
        if (sheetsHasJournals) store.setJournals(jRes.data)
        if (sheetsHasGoals)    store.setGoals(gRes.data)

        // ── PUSH: localStorage → Sheets (kalau Sheets kosong tapi lokal ada data) ──
        // Butuh adminApi untuk write — hanya berhasil kalau login admin aktif
        const getLocal = (key) => { try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] } }
        const localBooks    = getLocal('rtr_books')
        const localSessions = getLocal('rtr_sessions')
        const localJournals = getLocal('rtr_journals')

        if (!sheetsHasBooks && localBooks.length > 0) {
          console.log('[Reading] Pushing local books to Sheets:', localBooks.length)
          for (const b of localBooks) {
            await adminApi.createReadingBook(b).catch(e => console.warn('push book:', e.message))
          }
        }
        if (!sheetsHasSessions && localSessions.length > 0) {
          console.log('[Reading] Pushing local sessions to Sheets:', localSessions.length)
          for (const s of localSessions) {
            await adminApi.createReadingSession(s).catch(e => console.warn('push session:', e.message))
          }
        }
        if (!sheetsHasJournals && localJournals.length > 0) {
          console.log('[Reading] Pushing local journals to Sheets:', localJournals.length)
          for (const j of localJournals) {
            await adminApi.createReadingJournal(j).catch(e => console.warn('push journal:', e.message))
          }
        }

        console.log('[Reading] Sync complete')
      } catch (e) {
        console.warn('[Reading] Sync failed, using localStorage:', e.message)
      }
    }
    sync()
  }, []) // eslint-disable-line

  // Semua CRUD di-wrap dengan sync ke Sheets
  const wrapped = {
    ...store,

    addBook(book) {
      const nb = store.addBook(book)
      adminApi.createReadingBook(nb || book).catch(e => console.warn('sync addBook:', e.message))
      return nb
    },
    updateBook(id, patch) {
      store.updateBook(id, patch)
      // Ambil data terbaru setelah state update (delay 100ms cukup)
      setTimeout(() => {
        const updated = { ...store.books?.find(b => b.id === id), ...patch }
        if (updated.id) adminApi.updateReadingBook(id, updated).catch(e => console.warn('sync updateBook:', e.message))
      }, 100)
    },
    deleteBook(id) {
      store.deleteBook(id)
      adminApi.deleteReadingBook(id).catch(e => console.warn('sync deleteBook:', e.message))
    },
    addSession(session) {
      const ns = store.addSession(session)
      adminApi.createReadingSession(ns || session).catch(e => console.warn('sync addSession:', e.message))
      return ns
    },
    updateSession(id, patch) {
      store.updateSession?.(id, patch)
      // updateSession mungkin tidak ada di store lama — handle gracefully
    },
    deleteSession(id) {
      store.deleteSession(id)
      adminApi.deleteReadingSession(id).catch(e => console.warn('sync deleteSession:', e.message))
    },
    addJournal(journal) {
      const nj = store.addJournal(journal)
      adminApi.createReadingJournal(nj || journal).catch(e => console.warn('sync addJournal:', e.message))
      return nj
    },
    updateJournal(id, patch) {
      store.updateJournal(id, patch)
      adminApi.updateReadingJournal(id, patch).catch(e => console.warn('sync updateJournal:', e.message))
    },
    deleteJournal(id) {
      store.deleteJournal(id)
      adminApi.deleteReadingJournal(id).catch(e => console.warn('sync deleteJournal:', e.message))
    },
    updateGoals(goals) {
      store.updateGoals(goals)
      adminApi.saveReadingGoals(goals).catch(e => console.warn('sync updateGoals:', e.message))
    },
  }

  return <ReadingContext.Provider value={wrapped}>{children}</ReadingContext.Provider>
}

export function useReading() {
  const ctx = useContext(ReadingContext)
  if (!ctx) throw new Error('useReading must be used inside ReadingProvider')
  return ctx
}
