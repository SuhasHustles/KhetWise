export const formatNumber = (n) => Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })

export const formatPercent = (v) => {
  const pct = v * 100
  if (pct > 0 && pct < 0.1) return '<0.1%'
  if (pct > 99.9 && pct < 100) return '>99.9%'
  return `${pct.toFixed(1).replace(/\.0$/, '')}%`
}

export const formatDate = (iso) => {
  const d = new Date(iso)
  if (!iso || Number.isNaN(d.getTime())) return 'Date not recorded'
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}
