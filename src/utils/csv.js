const cell = (v) => {
  let s = String(v ?? '')
  // Stop spreadsheet apps from treating text from the backend as a formula.
  if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}`
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** Columns after `source` are additions; older columns keep their position. */
export function toCsv(entries, fields) {
  const head = ['date', ...fields.map((f) => f.key), 'crop', 'confidence', 'source', 'soil_source', 'weather_source', 'alternatives', 'note']
  const rows = entries.map((e) => {
    const src = e.provenance?.sources
    const alts = (e.result.alternatives ?? []).map((a) => `${a.crop}:${a.confidence ?? 'n/a'}`).join('; ')
    const note = e.result.source === 'demo' ? 'DEMO estimate, not a model prediction' : e.result.source === 'backend' ? '' : 'Origin of result not recorded'
    return [e.createdAt, ...fields.map((f) => e.inputs[f.key]), e.result.crop, e.result.confidence, e.result.source,
      src?.soil ?? 'not recorded', src?.weather ?? 'not recorded', alts, note]
  })
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\n')
}

export function downloadText(filename, text, type = 'text/csv') {
  // The byte-order mark makes Excel read UTF-8 (needed for Kannada crop names later).
  const body = type === 'text/csv' ? `\uFEFF${text}` : text
  const url = URL.createObjectURL(new Blob([body], { type: `${type};charset=utf-8` }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
