import { apiConfig, isDemoMode } from './apiConfig.js'

/** Asks the backend /health endpoint. Returns { state: 'demo' | 'online' | 'offline', info? }. */
export async function checkHealth(signal) {
  if (isDemoMode) return { state: 'demo' }
  try {
    const res = await fetch(`${apiConfig.baseUrl}/health`, { signal })
    if (!res.ok) return { state: 'offline' }
    return { state: 'online', info: await res.json() }
  } catch {
    return { state: 'offline' }
  }
}
