import { useSyncExternalStore } from 'react'
import { newId, parseHistory } from '../utils/history.js'

const KEY = 'khetwise.history.v1'
const LIMIT = 100

function load() {
  try { return parseHistory(localStorage.getItem(KEY)).slice(0, LIMIT) } catch { return [] }
}

let entries = load()
const listeners = new Set()

function commit(next) {
  entries = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* storage full or blocked: keep in memory only */ }
  listeners.forEach((l) => l())
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

export const historyStore = {
  add(inputs, result, provenance = null) {
    const entry = { id: newId(), createdAt: new Date().toISOString(), inputs, result, provenance }
    commit([entry, ...entries].slice(0, LIMIT))
    return entry
  },
  get: (id) => entries.find((e) => e.id === id) ?? null,
  remove: (id) => commit(entries.filter((e) => e.id !== id)),
  /** Puts a deleted entry back (used by Undo), keeping newest-first order. */
  restore(entry) {
    if (entries.some((e) => e.id === entry.id)) return
    commit([...entries, entry].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)).slice(0, LIMIT))
  },
  clear: () => commit([]),
}

export const useHistory = () => useSyncExternalStore(subscribe, () => entries)
export const useHistoryEntry = (id) => useSyncExternalStore(subscribe, () => entries.find((e) => e.id === id) ?? null)
