const cell = (v) => {
  let s = String(v ?? '')
  // Stop spreadsheet apps from treating text from the backend as a formula.
  if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}`
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(entries, fields) {
  const head = ['date', ...fields.map((f) => f.key), 'crop', 'confidence', 'source']
  const rows = entries.map((e) => [e.createdAt, ...fields.map((f) => e.inputs[f.key]), e.result.crop, e.result.confidence, e.result.source])
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\n')
}

export function downloadText(filename, text, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
