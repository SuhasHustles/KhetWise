import { beforeEach, describe, expect, it } from 'vitest'
import { WeatherError, aggregateClimate, fetchClimate, searchPlaces } from '../src/services/weatherService.js'
import { ExtractError, MAX_UPLOAD_BYTES, checkFile, extractSoil } from '../src/services/soilExtractService.js'
import { inputStore } from '../src/state/inputStore.js'

const json = (status, body) => async () => new Response(JSON.stringify(body), { status })

// Builds a synthetic daily block: every day of the given years has the same weather.
function dailyBlock(years, { t = 25, h = 70, p = 3 } = {}) {
  const time = [], temperature_2m_mean = [], relative_humidity_2m_mean = [], precipitation_sum = []
  for (const y of years) for (let m = 1; m <= 12; m++) {
    const days = new Date(y, m, 0).getDate()
    for (let d = 1; d <= days; d++) {
      time.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`)
      temperature_2m_mean.push(t); relative_humidity_2m_mean.push(h); precipitation_sum.push(p)
    }
  }
  return { time, temperature_2m_mean, relative_humidity_2m_mean, precipitation_sum }
}

describe('aggregateClimate', () => {
  it('averages temperature/humidity and gives MONTHLY rainfall, not a season total', () => {
    const a = aggregateClimate(dailyBlock([2023, 2024]), [6, 7, 8])
    expect(a.temperature).toBe(25)
    expect(a.humidity).toBe(70)
    // June 30 d, July 31 d, August 31 d at 3 mm/day: mean monthly total = (90 + 93 + 93) / 3 = 92
    expect(a.rainfall).toBe(92)
    expect(a.monthsCounted).toBe(6)
  })
  it('handles seasons that cross the year end', () => {
    const a = aggregateClimate(dailyBlock([2023, 2024]), [11, 12, 1, 2, 3])
    expect(a.monthsCounted).toBe(10)
  })
  it('ignores missing values and drops months with too few valid days', () => {
    const d = dailyBlock([2024])
    d.precipitation_sum = d.precipitation_sum.map((v, i) => (d.time[i].startsWith('2024-06') && Number(d.time[i].slice(-2)) > 10 ? null : v))
    const a = aggregateClimate(d, [6, 7])
    expect(a.rainfall).toBe(93) // June (only 10 valid days) is excluded; July is 31 x 3
    expect(a.monthsCounted).toBe(1)
  })
  it('returns null humidity when the service sends none', () => {
    const d = dailyBlock([2024]); delete d.relative_humidity_2m_mean
    expect(aggregateClimate(d, [6]).humidity).toBeNull()
  })
})

describe('weather service', () => {
  it('maps geocoding results and asks for India', async () => {
    let url
    const places = await searchPlaces('Mysuru', { fetchImpl: async (u) => { url = u; return json(200, { results: [{ id: 1, name: 'Mysuru', admin1: 'Karnataka', admin2: 'Mysuru', latitude: 12.3, longitude: 76.6 }, { name: 'bad' }] })() } })
    expect(url).toContain('countryCode=IN')
    expect(places).toEqual([expect.objectContaining({ label: 'Mysuru, Mysuru, Karnataka', lat: 12.3, lon: 76.6 })])
  })
  it('returns no places for empty or one-letter queries without calling the network', async () => {
    const never = async () => { throw new Error('should not be called') }
    expect(await searchPlaces(' a ', { fetchImpl: never })).toEqual([])
  })
  it('requests the last 5 COMPLETE years of daily data, never current weather', async () => {
    let url
    const r = await fetchClimate({ lat: 12.3, lon: 76.6, months: [6, 7], now: new Date('2026-12-05'), fetchImpl: async (u) => { url = new URL(u); return json(200, { daily: dailyBlock([2021, 2022, 2023, 2024, 2025]) })() } })
    expect(url.pathname).toBe('/v1/archive')
    expect(url.searchParams.get('start_date')).toBe('2021-01-01')
    expect(url.searchParams.get('end_date')).toBe('2025-12-31')
    expect(url.searchParams.get('daily')).toBe('temperature_2m_mean,precipitation_sum,relative_humidity_2m_mean')
    expect(r).toMatchObject({ startYear: 2021, endYear: 2025, temperature: 25, months: [6, 7] })
  })
  it('explains failures in plain language', async () => {
    await expect(fetchClimate({ lat: 1, lon: 1, months: [] })).rejects.toBeInstanceOf(WeatherError)
    await expect(searchPlaces('Mysuru', { fetchImpl: async () => { throw new TypeError('offline') } })).rejects.toThrow(/Could not reach/)
    await expect(fetchClimate({ lat: 1, lon: 1, months: [6], fetchImpl: json(429, { reason: 'Too many requests' }) })).rejects.toThrow('Too many requests')
    await expect(fetchClimate({ lat: 1, lon: 1, months: [6], fetchImpl: json(200, { daily: { time: [] } }) })).rejects.toThrow(/No weather data/)
  })
})

describe('soil card upload service', () => {
  const file = (name, size = 100) => ({ name, size })
  it('checks type and size before uploading', () => {
    expect(checkFile(file('card.pdf'))).toBeNull()
    expect(checkFile(file('card.JPG'))).toBeNull()
    expect(checkFile(file('card.exe'))).toMatch(/PDF, JPG/)
    expect(checkFile(file('big.png', MAX_UPLOAD_BYTES + 1))).toMatch(/8 MB/)
    expect(checkFile(file('empty.pdf', 0))).toMatch(/empty/)
  })
  it('refuses to pretend in demo mode', async () => {
    await expect(extractSoil(new Blob(['x']), { demo: true })).rejects.toMatchObject({ code: 'demo' })
  })
  it('posts multipart form data to /extract-soil and returns candidates', async () => {
    let seen
    const r = await extractSoil(new Blob(['x']), { demo: false, config: { baseUrl: 'http://x' }, fetchImpl: async (u, init) => { seen = { u, init }; return json(200, { fields: { N: null }, method: 'ocr' })() } })
    expect(seen.u).toBe('http://x/extract-soil')
    expect(seen.init.body).toBeInstanceOf(FormData)
    expect(seen.init.headers).toBeUndefined() // the browser must set the multipart boundary
    expect(r.method).toBe('ocr')
  })
  it('surfaces server errors, network errors and malformed replies', async () => {
    const cfg = { demo: false, config: { baseUrl: 'http://x' } }
    await expect(extractSoil(new Blob(['x']), { ...cfg, fetchImpl: json(503, { detail: 'The Tesseract OCR program is not installed on the server.' }) })).rejects.toThrow(/Tesseract/)
    await expect(extractSoil(new Blob(['x']), { ...cfg, fetchImpl: json(415, { detail: 'Unsupported file.' }) })).rejects.toThrow('Unsupported file.')
    await expect(extractSoil(new Blob(['x']), { ...cfg, fetchImpl: async () => { throw new TypeError('x') } })).rejects.toBeInstanceOf(ExtractError)
    await expect(extractSoil(new Blob(['x']), { ...cfg, fetchImpl: json(200, { nope: 1 }) })).rejects.toMatchObject({ code: 'bad_response' })
  })
})

describe('input provenance store', () => {
  beforeEach(() => inputStore.clear())
  it('records where soil and weather values came from', () => {
    inputStore.setSoil({ N: '1', P: '2', K: '3', ph: '6.5' }, { source: 'soil-health-card', units: { N: 'kg/ha' } })
    inputStore.setWeather({ temperature: '25' }, { source: 'open-meteo', place: 'X' })
    expect(inputStore.get().provenance).toEqual({ soil: 'soil-health-card', weather: 'open-meteo' })
    expect(inputStore.snapshot().soilMeta.units.N).toBe('kg/ha')
  })
  it('marks a verified card value as edited when changed afterwards, and typed values as manual', () => {
    inputStore.setSoil({ N: '1' }, { source: 'soil-health-card' })
    inputStore.setValues({ N: '9' }, 'N')
    expect(inputStore.get().provenance.soil).toBe('edited')
    inputStore.setValues({ rainfall: '90' }, 'rainfall')
    expect(inputStore.get().provenance.weather).toBe('manual')
  })
  it('restores a saved recommendation with its original sources', () => {
    inputStore.restore({ inputs: { N: 5 }, provenance: { sources: { soil: 'manual', weather: null }, soilMeta: null, weatherMeta: null } })
    expect(inputStore.get().values.N).toBe('5')
    expect(inputStore.get().provenance.soil).toBe('manual')
  })
})
