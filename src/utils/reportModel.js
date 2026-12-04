import { FIELDS } from '../config/fields.js'
import { getCrop } from '../data/cropInfo.js'
import { describeProvenance } from './provenance.js'
import { resultSource } from './history.js'

/** Where a value sits against the middle 90% of this crop's records in the training data. */
export function rangeStatus(value, stats) {
  const v = Number(value)
  if (!stats || value === '' || value === null || value === undefined || !Number.isFinite(v)) return 'unknown'
  if (v < stats.low) return 'below'
  if (v > stats.high) return 'above'
  return 'within'
}

/**
 * Everything the report page shows, computed from one saved entry. Nothing here is invented:
 * every field comes from the entry itself or from the static crop data.
 */
export function buildReport(entry) {
  const crop = getCrop(entry.result.crop)
  const status = resultSource(entry.result)
  const rows = FIELDS.filter((f) => entry.inputs[f.key] !== undefined && entry.inputs[f.key] !== '').map((f) => {
    const stats = crop.profile?.[f.key] ?? null
    return {
      key: f.key, label: f.label, group: f.group, value: Number(entry.inputs[f.key]),
      range: stats ? { low: stats.low, high: stats.high } : null,
      status: rangeStatus(entry.inputs[f.key], stats),
    }
  })
  const outside = rows.filter((r) => r.status === 'below' || r.status === 'above')
  return {
    id: entry.id,
    createdAt: entry.createdAt,
    status,
    isDemo: status === 'demo',
    crop,
    confidence: typeof entry.result.confidence === 'number' ? entry.result.confidence : null,
    model: entry.result.model ?? null,
    alternatives: (entry.result.alternatives ?? []).map((a) => ({ ...a, name: getCrop(a.crop).name })),
    soilRows: rows.filter((r) => r.group === 'soil'),
    weatherRows: rows.filter((r) => r.group === 'weather'),
    provenance: describeProvenance(entry.provenance),
    hasProvenance: describeProvenance(entry.provenance).length > 0,
    fit: { total: rows.length, within: rows.filter((r) => r.status === 'within').length, outside },
  }
}
