/**
 * Pure helpers for the saved-recommendation history. No browser APIs, so they can be tested directly.
 * Entries saved by earlier versions (no id, no provenance, no alternatives, no source) must still open.
 */

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

/** 'demo' | 'backend' | 'unknown'. Never guesses: an entry that does not say where it came from is 'unknown'. */
export const resultSource = (result) => (result?.source === 'demo' ? 'demo' : result?.source === 'backend' ? 'backend' : 'unknown')

export function normaliseEntry(raw, index = 0) {
  if (!isObject(raw) || !isObject(raw.inputs) || !isObject(raw.result)) return null
  if (typeof raw.result.crop !== 'string' || !raw.result.crop.trim()) return null

  const time = Date.parse(raw.createdAt)
  const alternatives = Array.isArray(raw.result.alternatives)
    ? raw.result.alternatives
      .filter((a) => isObject(a) && typeof a.crop === 'string' && a.crop.trim())
      .map((a) => ({ crop: a.crop, confidence: typeof a.confidence === 'number' && Number.isFinite(a.confidence) ? a.confidence : null }))
    : []
  const sources = raw.provenance?.sources
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `legacy-${Number.isFinite(time) ? time : 'x'}-${index}`,
    createdAt: Number.isFinite(time) ? new Date(time).toISOString() : null,
    inputs: raw.inputs,
    result: {
      ...raw.result,
      crop: raw.result.crop.trim(),
      confidence: typeof raw.result.confidence === 'number' && Number.isFinite(raw.result.confidence) ? raw.result.confidence : null,
      alternatives,
      source: resultSource(raw.result),
    },
    provenance: isObject(raw.provenance) && isObject(sources) ? raw.provenance : null,
  }
}

/** Parses the stored JSON, drops unusable entries, keeps ids unique and newest first. */
export function parseHistory(json) {
  let data
  try { data = JSON.parse(json ?? '[]') } catch { return [] }
  if (!Array.isArray(data)) return []
  const seen = new Set()
  const out = []
  data.forEach((raw, i) => {
    const e = normaliseEntry(raw, i)
    if (!e) return
    let id = e.id
    while (seen.has(id)) id = `${id}-dup`
    seen.add(id)
    out.push({ ...e, id })
  })
  return out.sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
