import { useCallback, useEffect, useRef, useState } from 'react'
import { predictCrop } from '../services/predictionService.js'
import { historyStore } from './useHistory.js'

// Survives page changes so a result is still there when the user comes back.
let lastEntry = null

export function usePrediction(initialEntry) {
  const [state, setState] = useState(() => {
    const entry = initialEntry ?? lastEntry
    return entry ? { status: 'success', entry } : { status: 'idle' }
  })
  const request = useRef(null)

  useEffect(() => () => request.current?.abort(), [])

  const run = useCallback(async (inputs, provenance) => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setState({ status: 'loading' })
    try {
      const result = await predictCrop(inputs, { signal: controller.signal })
      if (controller.signal.aborted) return
      lastEntry = historyStore.add(inputs, result, provenance)
      setState({ status: 'success', entry: lastEntry })
    } catch (error) {
      if (controller.signal.aborted) return
      setState({ status: 'error', error })
    }
  }, [])

  const reset = useCallback(() => {
    request.current?.abort()
    lastEntry = null
    setState({ status: 'idle' })
  }, [])

  return { ...state, run, reset }
}
