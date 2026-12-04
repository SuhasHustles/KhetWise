/**
 * Location search and climate averages from Open-Meteo (https://open-meteo.com, no API key).
 *
 * COMPATIBILITY ASSUMPTION (important)
 * The public crop dataset behind the model does not document what period its temperature,
 * humidity and rainfall columns represent. Its rainfall range (about 20 to 300 mm) fits an
 * average MONTHLY rainfall during the growing season, so that is what this service produces:
 *   temperature = mean of daily mean temperature over the chosen growing-season months
 *   humidity    = mean of daily mean relative humidity over the same months
 *   rainfall    = mean monthly rainfall total over the same months
 * averaged across several past years. Current-day weather is never used. The assumption is
 * shown to the farmer, who can edit every value before predicting.
 */
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive'
export const YEARS_AVERAGED = 5

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// Typical Indian cropping seasons. Exact dates vary by region and crop, so farmers can adjust the months.
export const SEASONS = [
  { id: 'kharif', label: 'Kharif (monsoon)', months: [6, 7, 8, 9, 10] },
  { id: 'rabi', label: 'Rabi (winter)', months: [11, 12, 1, 2, 3] },
  { id: 'summer', label: 'Summer', months: [3, 4, 5, 6] },
]

export class WeatherError extends Error {
  constructor(message, detail) { super(message); this.name = 'WeatherError'; this.detail = detail }
}

async function getJson(url, { signal, fetchImpl = fetch } = {}) {
  let res
  try { res = await fetchImpl(url, { signal }) } catch (e) {
    if (signal?.aborted) throw e
    throw new WeatherError('Could not reach the weather service. Check your internet connection, or type the weather values yourself.')
  }
  let body = null
  try { body = await res.json() } catch { /* handled below */ }
  if (!res.ok) throw new WeatherError(body?.reason ?? 'The weather service could not answer this request.', `HTTP ${res.status}`)
  return body
}

export async function searchPlaces(query, opts = {}) {
  const name = String(query ?? '').trim()
  if (name.length < 2) return []
  const url = `${GEOCODE_URL}?${new URLSearchParams({ name, count: '8', language: 'en', format: 'json', countryCode: 'IN' })}`
  const body = await getJson(url, opts)
  return (body?.results ?? [])
    .filter((r) => Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
    .map((r) => ({
      id: String(r.id ?? `${r.latitude},${r.longitude}`),
      name: r.name,
      district: r.admin2 ?? null,
      state: r.admin1 ?? null,
      lat: r.latitude,
      lon: r.longitude,
      label: [r.name, r.admin2, r.admin1].filter(Boolean).join(', '),
    }))
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const round1 = (n) => (n === null ? null : Math.round(n * 10) / 10)
const valid = (v) => typeof v === 'number' && Number.isFinite(v)

/**
 * Pure function. `daily` is Open-Meteo's daily block (time[], temperature_2m_mean[],
 * precipitation_sum[], relative_humidity_2m_mean[]); `months` is a list of 1-12.
 */
export function aggregateClimate(daily, months) {
  const wanted = new Set(months)
  const temps = [], hums = []
  const monthly = new Map() // "YYYY-M" -> { sum, days }
  ;(daily?.time ?? []).forEach((date, i) => {
    const [y, m] = date.split('-').map(Number)
    if (!wanted.has(m)) return
    const t = daily.temperature_2m_mean?.[i], h = daily.relative_humidity_2m_mean?.[i], p = daily.precipitation_sum?.[i]
    if (valid(t)) temps.push(t)
    if (valid(h)) hums.push(h)
    if (valid(p)) {
      const g = monthly.get(`${y}-${m}`) ?? { sum: 0, days: 0 }
      g.sum += p; g.days += 1
      monthly.set(`${y}-${m}`, g)
    }
  })
  // A month with fewer than 20 valid days would understate the total, so it is left out.
  const totals = [...monthly.values()].filter((g) => g.days >= 20).map((g) => g.sum)
  return { temperature: round1(mean(temps)), humidity: round1(mean(hums)), rainfall: round1(mean(totals)), monthsCounted: totals.length, days: temps.length }
}

export async function fetchClimate({ lat, lon, months, now = new Date(), years = YEARS_AVERAGED, ...opts }) {
  if (!months?.length) throw new WeatherError('Choose at least one growing-season month.')
  const endYear = now.getFullYear() - 1 // last complete year
  const startYear = endYear - years + 1
  const url = `${ARCHIVE_URL}?${new URLSearchParams({
    latitude: String(lat), longitude: String(lon),
    start_date: `${startYear}-01-01`, end_date: `${endYear}-12-31`,
    daily: 'temperature_2m_mean,precipitation_sum,relative_humidity_2m_mean', timezone: 'auto',
  })}`
  const body = await getJson(url, opts)
  const agg = aggregateClimate(body?.daily, months)
  if (agg.temperature === null && agg.rainfall === null) throw new WeatherError('No weather data was returned for this location.')
  return { ...agg, startYear, endYear, months: [...months].sort((a, b) => a - b), source: 'Open-Meteo historical weather (reanalysis)' }
}
