import { FIELDS } from '../config/fields.js'
import profiles from '../data/cropProfiles.json'

export function validateField(field, raw) {
  const text = String(raw ?? '').trim()
  if (text === '') return { error: `Enter a value for ${field.label}.` }
  const n = Number(text)
  if (!Number.isFinite(n)) return { error: 'Use numbers only, for example 42 or 6.5.' }
  if (n < field.min || n > field.max) return { error: `Enter a value from ${field.min} to ${field.max}.` }
  const seen = profiles.overall[field.key]
  if (seen && (n < seen.min || n > seen.max)) {
    return { warning: `Outside the reference data (${seen.min} to ${seen.max}). The prediction may be less reliable.` }
  }
  return {}
}

export function validateAll(values) {
  const errors = {}
  for (const f of FIELDS) {
    const { error } = validateField(f, values[f.key])
    if (error) errors[f.key] = error
  }
  return errors
}
