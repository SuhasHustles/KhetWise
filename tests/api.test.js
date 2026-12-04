import { describe, expect, it } from 'vitest'
import { httpPredict } from '../src/services/httpPredictionService.js'
import { rankBySimilarity } from '../src/services/mockPredictionService.js'
import { fromResponseBody, toConfidence } from '../src/services/responseAdapter.js'
import { validateAll } from '../src/utils/validation.js'
import { toCsv } from '../src/utils/csv.js'
import profiles from '../src/data/cropProfiles.json'
import { ALL_CROPS } from '../src/data/cropInfo.js'

const good = { N: '90', P: '42', K: '43', temperature: '20.9', humidity: '82', ph: '6.5', rainfall: '202.9' }
const config = { baseUrl: 'http://x', predictPath: '/predict', timeoutMs: 50 }
const reply = (status, body) => async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })

describe('validation', () => {
  it('accepts a good reading', () => expect(validateAll(good)).toEqual({}))
  it('rejects blanks, text and impossible values', () => {
    expect(Object.keys(validateAll({ ...good, N: '', P: 'abc', ph: '15', rainfall: '-1' })).sort()).toEqual(['N', 'P', 'ph', 'rainfall'])
  })
})

describe('response adapter', () => {
  it('normalises confidence', () => {
    expect(toConfidence(0.87)).toBe(0.87)
    expect(toConfidence(87)).toBeCloseTo(0.87)
    expect(toConfidence(undefined)).toBeNull()
    expect(toConfidence(500)).toBeNull()
  })
  it('accepts common field names', () => {
    expect(fromResponseBody({ prediction: ['rice'] }).crop).toBe('rice')
    expect(fromResponseBody({ recommended_crop: 'maize', probability: 55 }).confidence).toBeCloseTo(0.55)
  })
  it('rejects a response without a crop', () => expect(() => fromResponseBody({ ok: true })).toThrow(/crop name/))
})

describe('http service', () => {
  it('sends numbers and returns the backend crop', async () => {
    let sent
    const result = await httpPredict(good, { config, fetchImpl: async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return reply(200, { crop: 'jute' })() } })
    expect(sent.url).toBe('http://x/predict')
    expect(sent.body).toEqual({ N: 90, P: 42, K: 43, temperature: 20.9, humidity: 82, ph: 6.5, rainfall: 202.9 })
    expect(result).toMatchObject({ crop: 'jute', confidence: null })
  })
  it('surfaces validation errors from the server', async () => {
    await expect(httpPredict(good, { config, fetchImpl: reply(422, { detail: [{ loc: ['body', 'ph'], msg: 'Field required' }] }) })).rejects.toThrow('ph: Field required')
  })
  it('reports non-JSON, network failures and timeouts', async () => {
    await expect(httpPredict(good, { config, fetchImpl: reply(200, '<html>') })).rejects.toThrow(/not valid JSON/)
    await expect(httpPredict(good, { config, fetchImpl: async () => { throw new TypeError('x') } })).rejects.toMatchObject({ title: 'Could not reach the backend' })
    const hang = (_u, { signal }) => new Promise((_r, j) => signal.addEventListener('abort', () => j(new DOMException('a', 'AbortError'))))
    await expect(httpPredict(good, { config, fetchImpl: hang })).rejects.toMatchObject({ title: 'The backend took too long' })
  })
})

describe('data and demo service', () => {
  it('has notes for every crop in the profiles', () => {
    expect(ALL_CROPS).toHaveLength(Object.keys(profiles.crops).length)
    expect(ALL_CROPS.every((c) => c.profile)).toBe(true)
  })
  it('is deterministic', () => expect(rankBySimilarity(good)).toEqual(rankBySimilarity(good)))
  it('neutralises spreadsheet formulas in CSV', () => {
    expect(toCsv([{ createdAt: 'd', inputs: {}, result: { crop: '=1+1', confidence: null, source: 'backend' } }], [])).toContain("'=1+1")
  })
})
