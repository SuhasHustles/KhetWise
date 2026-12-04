import { useSyncExternalStore } from 'react'

/**
 * Holds the reading being prepared across pages (Soil test -> Recommend), together with
 * WHERE each group of values came from. Provenance is saved with each recommendation so a
 * report never presents an estimate or an unchecked value as a lab measurement.
 *
 *  soil:    'manual' | 'soil-health-card' | 'edited'
 *  weather: 'manual' | 'open-meteo'       | 'edited'
 */
const empty = () => ({ values: {}, provenance: { soil: null, weather: null }, soilMeta: null, weatherMeta: null })
let state = empty()
const listeners = new Set()
const set = (next) => { state = next; listeners.forEach((l) => l()) }

export const SOIL_KEYS = ['N', 'P', 'K', 'ph']
export const WEATHER_KEYS = ['temperature', 'humidity', 'rainfall']

export const inputStore = {
  get: () => state,
  setSoil(values, meta) {
    set({ ...state, values: { ...state.values, ...values }, provenance: { ...state.provenance, soil: meta.source }, soilMeta: meta })
  },
  setWeather(values, meta) {
    set({ ...state, values: { ...state.values, ...values }, provenance: { ...state.provenance, weather: meta.source }, weatherMeta: meta })
  },
  /** Keep the form's current values; mark a group 'edited' when the person changes a field in it. */
  setValues(values, changedKey) {
    let provenance = state.provenance
    const group = SOIL_KEYS.includes(changedKey) ? 'soil' : WEATHER_KEYS.includes(changedKey) ? 'weather' : null
    if (group) provenance = { ...provenance, [group]: provenance[group] === null ? 'manual' : provenance[group] === 'manual' ? 'manual' : 'edited' }
    set({ ...state, values, provenance })
  },
  /** Restore a saved recommendation so it can be re-opened and edited with its original sources. */
  restore(entry) {
    set({ ...empty(), values: Object.fromEntries(Object.entries(entry.inputs).map(([k, v]) => [k, String(v)])),
      provenance: entry.provenance?.sources ?? { soil: null, weather: null }, soilMeta: entry.provenance?.soilMeta ?? null, weatherMeta: entry.provenance?.weatherMeta ?? null })
  },
  clear: () => set(empty()),
  /** Compact summary saved with a recommendation. */
  snapshot: () => ({ sources: state.provenance, soilMeta: state.soilMeta, weatherMeta: state.weatherMeta }),
}

export const useInputs = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)
