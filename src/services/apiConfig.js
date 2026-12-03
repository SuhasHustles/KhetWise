const env = import.meta.env ?? {}

export const apiConfig = {
  baseUrl: (env.VITE_API_BASE_URL ?? '').trim().replace(/\/$/, ''),
  predictPath: env.VITE_PREDICT_PATH || '/predict',
  timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 15000,
}

export const isDemoMode = apiConfig.baseUrl === ''
