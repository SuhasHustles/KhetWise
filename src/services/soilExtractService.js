import { apiConfig, isDemoMode } from './apiConfig.js'

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024
export const ACCEPTED = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp'

export class ExtractError extends Error {
  constructor(message, { code, detail } = {}) { super(message); this.name = 'ExtractError'; this.code = code; this.detail = detail }
}

/** Quick client-side check. The server checks the file contents again. */
export function checkFile(file) {
  if (!file) return 'Choose a file first.'
  if (!/\.(pdf|jpe?g|png|webp)$/i.test(file.name)) return 'Choose a PDF, JPG, PNG or WebP file.'
  if (file.size === 0) return 'This file is empty.'
  if (file.size > MAX_UPLOAD_BYTES) return 'This file is larger than 8 MB. Try a smaller photo or scan.'
  return null
}

/** Uploads a Soil Health Card to the backend and returns candidate readings. */
export async function extractSoil(file, { signal, config = apiConfig, demo = isDemoMode, fetchImpl = fetch } = {}) {
  if (demo) throw new ExtractError('Reading a card needs the KhetWise server, which is not connected. Enter your values manually instead.', { code: 'demo' })
  const form = new FormData()
  form.append('file', file)
  let res
  try {
    res = await fetchImpl(`${config.baseUrl}/extract-soil`, { method: 'POST', body: form, signal })
  } catch (e) {
    if (signal?.aborted) throw e
    throw new ExtractError('Could not reach the KhetWise server. Check that it is running, or enter your values manually.', { code: 'network' })
  }
  let body = null
  try { body = await res.json() } catch { /* handled below */ }
  if (!res.ok) {
    const detail = typeof body?.detail === 'string' ? body.detail : null
    const msg = res.status === 503 ? (detail ?? 'Card reading is not set up on the server.') : (detail ?? 'The card could not be read.')
    throw new ExtractError(msg, { code: `http_${res.status}`, detail: `HTTP ${res.status}` })
  }
  if (!body?.fields) throw new ExtractError('The server sent an unexpected reply.', { code: 'bad_response' })
  return body
}
