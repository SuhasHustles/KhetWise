import { describe, expect, it } from 'vitest'
import { FIELDS } from '../src/config/fields.js'
import { toCsv } from '../src/utils/csv.js'
import { normaliseEntry, parseHistory, resultSource } from '../src/utils/history.js'
import { describeProvenance } from '../src/utils/provenance.js'
import { buildReport, rangeStatus } from '../src/utils/reportModel.js'
import { formatDate } from '../src/utils/format.js'
import { REPORT_DISCLAIMER, REPORT_PRECAUTIONS } from '../src/content/report.js'

const inputs = { N: 90, P: 42, K: 43, temperature: 21, humidity: 82, ph: 6.5, rainfall: 203 }
const modern = {
  id: 'a1', createdAt: '2026-10-01T10:00:00.000Z', inputs,
  result: { crop: 'rice', confidence: 0.9, source: 'backend', model: 'rf', alternatives: [{ crop: 'jute', confidence: 0.05 }] },
  provenance: { sources: { soil: 'soil-health-card', weather: 'open-meteo' }, soilMeta: { units: { N: 'kg/ha' } }, weatherMeta: { startYear: 2021, endYear: 2025, months: [6, 7], place: 'Mysuru' } },
}
// Shape saved by Phase 1: no id, no provenance, no alternatives, no source.
const legacy = { createdAt: '2026-01-01T00:00:00.000Z', inputs, result: { crop: 'maize', confidence: 0.5 } }

describe('history normalisation', () => {
  it('keeps modern entries unchanged', () => {
    const e = normaliseEntry(modern)
    expect(e.id).toBe('a1')
    expect(e.result.source).toBe('backend')
    expect(e.provenance.sources.soil).toBe('soil-health-card')
  })
  it('opens legacy entries without inventing provenance or a source', () => {
    const e = normaliseEntry(legacy, 3)
    expect(e.id).toMatch(/^legacy-/)
    expect(e.provenance).toBeNull()
    expect(e.result.alternatives).toEqual([])
    expect(e.result.source).toBe('unknown')
    expect(resultSource({ source: 'demo' })).toBe('demo')
  })
  it('drops unusable entries and fixes bad fields', () => {
    expect(normaliseEntry(null)).toBeNull()
    expect(normaliseEntry({ inputs, result: {} })).toBeNull()
    const e = normaliseEntry({ ...legacy, createdAt: 'nonsense', result: { crop: 'rice', confidence: 'x', alternatives: [null, { crop: 'jute' }] } })
    expect(e.createdAt).toBeNull()
    expect(e.result.confidence).toBeNull()
    expect(e.result.alternatives).toEqual([{ crop: 'jute', confidence: null }])
  })
  it('parses stored JSON safely, de-duplicates ids and sorts newest first', () => {
    expect(parseHistory('not json')).toEqual([])
    expect(parseHistory('{"a":1}')).toEqual([])
    expect(parseHistory(null)).toEqual([])
    const list = parseHistory(JSON.stringify([legacy, modern, { ...modern }]))
    expect(list).toHaveLength(3)
    expect(new Set(list.map((e) => e.id)).size).toBe(3)
    expect(list[0].createdAt >= list[1].createdAt).toBe(true)
  })
  it('formats a missing date without printing Invalid Date', () => {
    expect(formatDate(null)).toBe('Date not recorded')
  })
})

describe('CSV export', () => {
  it('includes provenance and marks demo rows', () => {
    const csv = toCsv([normaliseEntry(modern), normaliseEntry({ ...modern, id: 'd', result: { ...modern.result, source: 'demo' } }), normaliseEntry(legacy)], FIELDS)
    const [head, ...rows] = csv.split('\n')
    expect(head.split(',')).toEqual(expect.arrayContaining(['soil_source', 'weather_source', 'alternatives', 'note']))
    expect(rows[0]).toContain('soil-health-card')
    expect(rows[0]).toContain('jute:0.05')
    expect(rows[1]).toContain('DEMO estimate')
    expect(rows[2]).toContain('not recorded')
  })
})

describe('provenance description', () => {
  it('is empty for old entries', () => expect(describeProvenance(null)).toEqual([]))
  it('describes card and climate sources honestly', () => {
    const rows = describeProvenance(modern.provenance)
    expect(rows[0].text).toMatch(/checked by you/)
    expect(rows[0].extra).toMatch(/N: kg\/ha/)
    expect(rows[1].text).toMatch(/not a weather-station reading/)
  })
})

describe('report model', () => {
  it('flags values outside the training range and never calls them errors', () => {
    expect(rangeStatus(10, { low: 20, high: 30 })).toBe('below')
    expect(rangeStatus(40, { low: 20, high: 30 })).toBe('above')
    expect(rangeStatus(25, { low: 20, high: 30 })).toBe('within')
    expect(rangeStatus('', { low: 20, high: 30 })).toBe('unknown')
    expect(rangeStatus(5, null)).toBe('unknown')
  })
  it('builds a full report for a modern entry', () => {
    const r = buildReport(normaliseEntry(modern))
    expect(r.isDemo).toBe(false)
    expect(r.crop.name).toBe('Rice')
    expect(r.soilRows.map((x) => x.key)).toEqual(['N', 'P', 'K', 'ph'])
    expect(r.weatherRows.length).toBeGreaterThan(0)
    expect(r.alternatives[0].name).toBe('Jute')
    expect(r.hasProvenance).toBe(true)
    expect(r.fit.within + r.fit.outside.length).toBeLessThanOrEqual(r.fit.total)
  })
  it('marks demo results and survives legacy entries', () => {
    expect(buildReport(normaliseEntry({ ...modern, result: { ...modern.result, source: 'demo' } })).isDemo).toBe(true)
    const r = buildReport(normaliseEntry(legacy))
    expect(r.status).toBe('unknown')
    expect(r.hasProvenance).toBe(false)
    expect(r.alternatives).toEqual([])
  })
  it('handles a crop the app has no notes on', () => {
    const r = buildReport(normaliseEntry({ ...modern, result: { crop: 'quinoa', confidence: null, alternatives: [] } }))
    expect(r.crop.known).toBe(false)
    expect(r.confidence).toBeNull()
  })
  it('keeps the disclaimer and units caution content', () => {
    expect(REPORT_DISCLAIMER).toMatch(/not a substitute for a laboratory soil report/)
    expect(REPORT_PRECAUTIONS.join(' ')).toMatch(/does not convert units/)
    expect(REPORT_PRECAUTIONS.join(' ')).not.toMatch(/\bkg per\b|\bkg\/acre\b/)
  })
})
