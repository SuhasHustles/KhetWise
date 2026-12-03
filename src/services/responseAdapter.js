import { PredictionError } from './errors.js'

const pickName = (o) => o?.crop ?? o?.recommended_crop ?? o?.prediction ?? o?.label ?? o?.name

/** Accepts 0–1 or 0–100 and returns 0–1, or null when absent or invalid. */
export function toConfidence(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0 || n > 100) return null
  return n > 1 ? n / 100 : n
}

/** Converts a backend response into the single shape the UI renders. */
export function fromResponseBody(body) {
  let name = pickName(body)
  if (Array.isArray(name)) name = name[0]
  if (typeof name !== 'string' || !name.trim()) {
    throw new PredictionError(
      'Unexpected response from the backend',
      'The response did not contain a crop name. Expected a field such as "crop" or "prediction".',
      JSON.stringify(body)?.slice(0, 400),
    )
  }
  const list = body.alternatives ?? body.top_crops ?? []
  const alternatives = (Array.isArray(list) ? list : [])
    .map((a) => ({ crop: pickName(a), confidence: toConfidence(a?.confidence ?? a?.probability) }))
    .filter((a) => typeof a.crop === 'string' && a.crop.toLowerCase() !== name.trim().toLowerCase())
    .slice(0, 3)
  return {
    crop: name.trim(),
    confidence: toConfidence(body.confidence ?? body.probability),
    alternatives,
    model: typeof body.model === 'string' ? body.model : null,
  }
}
