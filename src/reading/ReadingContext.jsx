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
        // Gunakan endpoint PUBLIC untuk READ — tidak butuh login admin
        const [bRes, sRes, jRes, gRes] = await Promise.all([
          api.getReadingBooks().catch(() => null),
          api.getReadingSessions().catch(() => null),
          api.getReadingJournals().catch(() => null),
          api.getReadingGoals().catch(() => null),
        ])

        // PULL: Sheets → state (hanya kalau request berhasil dan ada data)
        // Kalau request gagal (null) → pakai localStorage yang sudah ada
        if (bRes?.data?.length > 0) {
          // Deduplicate by id sebelum set ke store
          const seen = new Set()
          const unique = bRes.data.filter(b => {
            if (!b.id || seen.has(b.id)) return false
            seen.add(b.id); return true
          })
          store.setBooks(unique)
        }
        if (sRes?.data?.length > 0) {
          const seen = new Set()
          const unique = sRes.data.filter(s => {
            if (!s.id || seen.has(s.id)) return false
            seen.add(s.id); return true
          })
          store.setSessions(unique)
        }
        if (jRes?.data?.length > 0) {
          const seen = new Set()
          const unique = jRes.data.filter(j => {
            if (!j.id || seen.has(j.id)) return false
            seen.add(j.id); return true
          })
          store.setJournals(unique)
        }
        if (gRes?.data && Object.keys(gRes.data).length > 0) {
          store.setGoals(gRes.data)
        }

        // CATATAN: Tidak ada push lokal → Sheets untuk menghindari duplikat.
        // Data selalu ditulis ke Sheets saat CRUD (addBook, updateBook, dll).
        // Kalau Sheets kosong = data memang belum ada atau sudah dihapus.

        console.log('[Reading] Sync complete — books:', bRes?.data?.length ?? 'failed', 'sessions:', sRes?.data?.length ?? 'failed')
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
      // Langsung sync ke Sheets tanpa setTimeout — gunakan patch saja
      // agar tidak terjadi race condition dengan closure nilai lama
      const current = store.books?.find(b => b.id === id)
      if (current) {
        const updated = { ...current, ...patch }
        adminApi.updateReadingBook(id, updated).catch(e => console.warn('sync updateBook:', e.message))
      } else {
        adminApi.updateReadingBook(id, patch).catch(e => console.warn('sync updateBook:', e.message))
      }
    },
    deleteBook(id) {
      store.deleteBook(id)
      adminApi.deleteReadingBook(id).catch(e => console.warn('sync deleteBook:', e.message))
    },
    addSession(session) {
      const ns = store.addSession(session)
      adminApi.createReadingSession(ns || session).catch(e => console.warn('sync addSession:', e.message))
      // Juga sync currentPage ke Sheets jika addSession mengupdate buku
      const book = store.books?.find(b => b.id === session.bookId)
      const endPage = Number(session.endPage) || 0
      const currentPage = Number(book?.currentPage) || 0
      if (book && endPage > currentPage) {
        const patch = { currentPage: endPage }
        const totalPages = Number(book.totalPages) || 0
        if (totalPages && endPage >= totalPages) {
          patch.status = 'Selesai'
          patch.finishedDate = session.date
        } else if (book.status === 'Belum Dibaca') {
          patch.status = 'Sedang Dibaca'
          patch.startDate = session.date
        }
        const updated = { ...book, ...patch }
        adminApi.updateReadingBook(book.id, updated).catch(e => console.warn('sync currentPage:', e.message))
      }
      return ns
    },
    updateSession(id, patch) {
      store.updateSession?.(id, patch)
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
