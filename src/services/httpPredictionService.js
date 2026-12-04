import { apiConfig } from './apiConfig.js'
import { PredictionError } from './errors.js'
import { toRequestBody } from './requestAdapter.js'
import { fromResponseBody } from './responseAdapter.js'

function describeDetail(payload) {
  const d = payload?.detail ?? payload?.error ?? payload?.message
  if (Array.isArray(d)) return d.map((x) => `${x.loc?.at(-1) ?? 'input'}: ${x.msg}`).join('; ')
  return typeof d === 'string' ? d : null
}

export async function httpPredict(values, { signal, config = apiConfig, fetchImpl = fetch } = {}) {
  const url = `${config.baseUrl}${config.predictPath}`
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => { timedOut = true; controller.abort() }, config.timeoutMs)
  const forwardAbort = () => controller.abort()
  signal?.addEventListener('abort', forwardAbort)

  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(toRequestBody(values)),
      signal: controller.signal,
    })
    const text = await res.text()
    let payload = null
    try { payload = JSON.parse(text) } catch { /* handled below */ }

    if (!res.ok) {
      throw new PredictionError(
        res.status >= 500 ? 'The backend ran into an error' : 'The backend rejected the request',
        describeDetail(payload) ?? (res.status === 404
          ? `Nothing was found at ${url}. Check the predict path.`
          : 'Check the backend terminal for the cause, then try again.'),
        `HTTP ${res.status} from ${url}`,
      )
    }
    if (payload === null) {
      throw new PredictionError('Unexpected response from the backend', 'The response was not valid JSON.', text.slice(0, 200))
    }
    return fromResponseBody(payload)
  } catch (err) {
    if (err instanceof PredictionError || signal?.aborted) throw err
    if (timedOut) {
      throw new PredictionError('The backend took too long', `No reply within ${config.timeoutMs / 1000} seconds. Check that the model server is responding.`, url)
    }
    throw new PredictionError('Could not reach the backend', 'Make sure the server is running, the URL is correct and CORS allows this app.', url)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', forwardAbort)
  }
}
