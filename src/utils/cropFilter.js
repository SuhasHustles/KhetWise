/** Pure search and filter for the Crop Explorer. Empty or 'All' means no filter on that field. */
export function filterCrops(crops, { query = '', category = 'All', season = 'All', water = 'All' } = {}) {
  const q = query.trim().toLowerCase()
  return crops.filter((c) => {
    if (category !== 'All' && c.category !== category) return false
    if (season !== 'All' && !(c.agro?.seasons ?? []).includes(season)) return false
    if (water !== 'All' && !(c.agro?.waterLevels ?? []).includes(water)) return false
    if (!q) return true
    const hay = [c.name, c.category, c.agro?.description, c.agro?.soil, c.agro?.season, ...(c.agro?.seasons ?? [])].join(' ').toLowerCase()
    return hay.includes(q)
  })
}
