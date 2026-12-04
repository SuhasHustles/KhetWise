import { describe, expect, it } from 'vitest'
import { ALL_CROPS, CATEGORIES, getCrop, profiles } from '../src/data/cropInfo.js'
import { AGRONOMY, SEASONS, WATER_LEVELS } from '../src/data/cropAgronomy.js'
import { filterCrops } from '../src/utils/cropFilter.js'

const TEXT_FIELDS = ['description', 'soil', 'nutrients', 'temperature', 'water', 'season', 'duration', 'considerations']

describe('crop agronomy data', () => {
  it('covers every crop in the training data', () => {
    for (const key of Object.keys(profiles.crops)) expect(Object.keys(AGRONOMY)).toContain(key)
    expect(ALL_CROPS).toHaveLength(Object.keys(profiles.crops).length)
  })
  it('has every field filled in and valid filter tags', () => {
    for (const [key, a] of Object.entries(AGRONOMY)) {
      for (const f of TEXT_FIELDS) expect(typeof a[f] === 'string' && a[f].length > (f === 'season' ? 5 : 20)).toBe(true)
      expect(a.seasons.length).toBeGreaterThan(0)
      expect(a.seasons.every((s) => SEASONS.includes(s))).toBe(true)
      expect(a.waterLevels.length).toBeGreaterThan(0)
      expect(a.waterLevels.every((w) => WATER_LEVELS.includes(w))).toBe(true)
      expect(getCrop(key).agro).toBe(a)
    }
  })
  it('contains no fertiliser quantities, yield or profit claims', () => {
    const all = Object.values(AGRONOMY).flatMap((a) => TEXT_FIELDS.map((f) => a[f])).join(' ')
    expect(all).not.toMatch(/\d+\s*(kg|g|gm|quintal|tonne|ton|q)\b/i)
    expect(all).not.toMatch(/per (acre|hectare|ha)\b/i)
    expect(all).not.toMatch(/profit|guarantee|assured|bumper/i)
  })
  it('sends every nutrient note to soil-test-based advice', () => {
    for (const a of Object.values(AGRONOMY)) expect(a.nutrients).toMatch(/soil-test-based/)
  })
  it('keeps unknown crops displayable', () => {
    const c = getCrop('quinoa')
    expect(c.agro).toBeNull()
    expect(c.known).toBe(false)
  })
})

describe('crop filter', () => {
  it('returns everything with no filters', () => expect(filterCrops(ALL_CROPS)).toHaveLength(ALL_CROPS.length))
  it('searches names and notes, case-insensitively', () => {
    expect(filterCrops(ALL_CROPS, { query: '  RICE ' }).map((c) => c.key)).toContain('rice')
    expect(filterCrops(ALL_CROPS, { query: 'sandy' }).length).toBeGreaterThan(1)
    expect(filterCrops(ALL_CROPS, { query: 'zzzz' })).toHaveLength(0)
  })
  it('filters by category, season and water, and combines them', () => {
    const pulses = filterCrops(ALL_CROPS, { category: 'Pulse' })
    expect(pulses.length).toBeGreaterThan(0)
    expect(pulses.every((c) => c.category === 'Pulse')).toBe(true)
    expect(filterCrops(ALL_CROPS, { season: 'Rabi' }).map((c) => c.key)).toContain('chickpea')
    const lowRabi = filterCrops(ALL_CROPS, { season: 'Rabi', water: 'Low' })
    expect(lowRabi.every((c) => c.agro.seasons.includes('Rabi') && c.agro.waterLevels.includes('Low'))).toBe(true)
    expect(filterCrops(ALL_CROPS, { category: 'Cereal', water: 'High' }).map((c) => c.key)).toEqual(['rice'])
    expect(CATEGORIES.length).toBeGreaterThan(0)
  })
  it('does not crash on crops without notes', () => {
    expect(filterCrops([getCrop('quinoa')], { season: 'Rabi' })).toHaveLength(0)
    expect(filterCrops([getCrop('quinoa')], { query: 'quinoa' })).toHaveLength(1)
  })
})
