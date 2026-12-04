import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FIELDS } from '../src/config/fields.js'
import {
  FERTILITY, GUIDE_UI, MANAGEMENT, NUTRIENT_GUIDE, PH_BANDS, SOIL_HEALTH_CARD, SOIL_TEST_BASED_NOTE,
  SYMPTOMS_CAVEAT, TEST_LIMITS, WEATHER_GUIDE, WHEN_TO_TEST, WHY_TEST,
} from '../src/content/soilGuide.js'

const allText = () => JSON.stringify([NUTRIENT_GUIDE, FERTILITY, MANAGEMENT, WEATHER_GUIDE, WHY_TEST, SOIL_TEST_BASED_NOTE,
  WHEN_TO_TEST, TEST_LIMITS, SOIL_HEALTH_CARD, GUIDE_UI, PH_BANDS.map((b) => b.name)])

/** Every .js/.jsx file under a folder, read as text (tests run from the project root). */
const sourceFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? sourceFiles(p) : /\.jsx?$/.test(n) ? [[p, readFileSync(p, 'utf8')]] : []
})

describe('soil guide content', () => {
  it('covers N, P, K and pH with role, low and high signs', () => {
    for (const k of ['N', 'P', 'K', 'ph']) {
      const g = NUTRIENT_GUIDE[k]
      expect(g.role.length).toBeGreaterThan(30)
      expect(g.low.length).toBeGreaterThan(0)
      expect(g.high.length).toBeGreaterThan(0)
      expect(g.note.length).toBeGreaterThan(20)
    }
  })
  it('has a guide entry for every weather input', () => {
    for (const f of FIELDS.filter((x) => x.group === 'weather')) expect(WEATHER_GUIDE[f.key].length).toBeGreaterThan(30)
  })
  it('contains no fertiliser quantities or application rates', () => {
    expect(allText()).not.toMatch(/\d+\s*(kg|g|gm|grams|tonnes?|quintals?|litres?|bags?)\b/i)
    expect(allText()).not.toMatch(/per (acre|hectare|ha|plant|tree)\b/i)
    expect(allText()).not.toMatch(/\bkg\/ha\b/i)
  })
  it('names no fertiliser products and makes no yield or profit claims', () => {
    expect(allText()).not.toMatch(/\burea\b|\bDAP\b|\bMOP\b|muriate|super ?phosphate|\bpotash\b|\bNPK 1/i)
    expect(allText()).not.toMatch(/profit|guarantee|bumper|higher yield|increase yield/i)
  })
  it('routes fertiliser advice to soil-test-based recommendations', () => {
    expect(SOIL_TEST_BASED_NOTE).toMatch(/soil-test-based/)
    expect(SOIL_TEST_BASED_NOTE).toMatch(/Soil Health Card/)
    expect(MANAGEMENT.some((m) => /soil-test-based/.test(m.text))).toBe(true)
    expect(SYMPTOMS_CAVEAT).toMatch(/soil test/)
  })
})

describe('field definitions', () => {
  it('never claims a unit for N, P or K', () => {
    for (const k of ['N', 'P', 'K']) {
      const f = FIELDS.find((x) => x.key === k)
      expect(f.unit).toBe('')
      expect(f.hint).toMatch(/does not define the unit/)
    }
  })
  it('no longer carries fertiliser hints', () => {
    for (const f of FIELDS) { expect(f.raise).toBe(undefined); expect(f.about).toBe(undefined) }
  })
  it('keeps the rainfall assumption visible', () => {
    expect(FIELDS.find((x) => x.key === 'rainfall').hint).toMatch(/monthly/)
  })
})

describe('guide content added for the soil guide page', () => {
  it('covers when to test, what a test cannot tell you, and reading a Soil Health Card', () => {
    expect(WHEN_TO_TEST.length).toBeGreaterThanOrEqual(4)
    expect(TEST_LIMITS.length).toBeGreaterThanOrEqual(3)
    expect(SOIL_HEALTH_CARD.parameters.length).toBeGreaterThanOrEqual(4)
    expect(SOIL_HEALTH_CARD.reading.length).toBeGreaterThanOrEqual(4)
  })
  it('tells farmers to follow the rating and the unit printed on their own card, and never converts', () => {
    const t = SOIL_HEALTH_CARD.reading.join(' ')
    expect(t).toMatch(/rating printed on your own card/)
    expect(t).toMatch(/unit printed beside each value/)
    expect(t).toMatch(/does not convert units/)
    expect(t).toMatch(/soil-test-based/)
  })
  it('says the training-data ranges are not nutrient ratings or targets', () => {
    expect(GUIDE_UI.rangesNotRatings).toMatch(/not ratings/)
    expect(GUIDE_UI.rangesNotRatings).toMatch(/not targets/)
  })
  it('keeps the “off value” advice tied to soil-test-based recommendations', () => {
    expect(GUIDE_UI.offText).toMatch(/soil-test-based/)
  })
  it('has a heading and a short contents label for every section', () => {
    expect(Object.keys(GUIDE_UI.tocShort).sort()).toEqual(Object.keys(GUIDE_UI.sections).sort())
  })
  it('keeps salinity advice local and quantity-free', () => {
    const salty = MANAGEMENT.find((m) => /salty/i.test(m.title))
    expect(salty.text).toMatch(/agriculture officer/)
  })
})

describe('no fertiliser or unit claims anywhere in the app source', () => {
  const files = sourceFiles('src')
  it('finds the source files (sanity check for this test)', () => expect(files.length).toBeGreaterThan(30))
  it('never uses the old “soil ratio” unit', () => {
    for (const [path, text] of files) expect([path, /soil ratio/i.test(text)]).toEqual([path, false])
  })
  it('names no fertiliser products in content, data or field definitions', () => {
    const risky = /\burea\b|\bDAP\b|\bMOP\b|muriate|super ?phosphate|\bpotash\b|rock phosphate|bone meal|wood ash/i
    for (const [path, text] of files.filter(([p]) => /content|data|config/.test(p))) expect([path, risky.test(text)]).toEqual([path, false])
  })
})
