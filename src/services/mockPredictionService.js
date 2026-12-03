/**
 * TEMPORARY DEMO SERVICE. This is not a trained model.
 *
 * It ranks crops by how close the inputs are to each crop's average in
 * cropProfiles.json, so the interface can be exercised without a backend.
 * It is used only when VITE_API_BASE_URL is empty. Delete this file (and its
 * branch in predictionService.js) once your backend is permanent.
 */
import { FIELDS } from '../config/fields.js'
import profiles from '../data/cropProfiles.json'

export function rankBySimilarity(values) {
  const scored = Object.entries(profiles.crops).map(([crop, stats]) => {
    let logScore = 0
    for (const { key } of FIELDS) {
      const s = stats[key]
      if (!s) continue
      // A floor on the spread stops very narrow features from dominating.
      const spread = Math.max(s.std, profiles.overall[key].std * 0.15)
      logScore += -0.5 * ((Number(values[key]) - s.mean) / spread) ** 2 - Math.log(spread)
    }
    return { crop, logScore }
  })
  const best = Math.max(...scored.map((s) => s.logScore))
  const total = scored.reduce((sum, s) => sum + Math.exp(s.logScore - best), 0)
  return scored
    .map((s) => ({ crop: s.crop, confidence: Math.exp(s.logScore - best) / total }))
    .sort((a, b) => b.confidence - a.confidence)
}

export async function mockPredict(values, { signal, delayMs = 900 } = {}) {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, delayMs)
    signal?.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')) })
  })
  const [first, ...rest] = rankBySimilarity(values)
  return { ...first, alternatives: rest.slice(0, 3), model: null }
}
