import { useSyncExternalStore } from 'react'

const KEY = 'khetwise.history.v1'
const LIMIT = 100

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data.filter((e) => e?.inputs && e?.result?.crop) : []
  } catch {
    return []
  }
}

let entries = load()
const listeners = new Set()

function commit(next) {
  entries = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* keep in memory only */ }
  listeners.forEach((l) => l())
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

export const historyStore = {
  add(inputs, result, provenance = null) {
    const entry = { id: `${Date.now()}-${entries.length}`, createdAt: new Date().toISOString(), inputs, result, provenance }
    commit([entry, ...entries].slice(0, LIMIT))
    return entry
  },
  remove: (id) => commit(entries.filter((e) => e.id !== id)),
  clear: () => commit([]),
}

export const useHistory = () => useSyncExternalStore(subscribe, () => entries)
