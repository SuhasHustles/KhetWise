import { isDemoMode } from './apiConfig.js'
import { httpPredict } from './httpPredictionService.js'
import { mockPredict } from './mockPredictionService.js'

/**
 * The only function the UI calls. A configured backend is never silently
 * replaced by the demo: if it fails, the user sees the error.
 */
export async function predictCrop(values, options) {
  const result = isDemoMode ? await mockPredict(values, options) : await httpPredict(values, options)
  return { ...result, source: isDemoMode ? 'demo' : 'backend' }
}
