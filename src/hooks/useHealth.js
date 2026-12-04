import { useEffect, useState } from 'react'
import { checkHealth } from '../services/healthService.js'

/** Polls backend health: immediately, every 30 s, and when the tab regains focus. */
export function useHealth() {
  const [health, setHealth] = useState({ state: 'checking' })
  useEffect(() => {
    let ctrl = new AbortController()
    const run = () => { ctrl.abort(); ctrl = new AbortController(); checkHealth(ctrl.signal).then((h) => { if (!ctrl.signal.aborted) setHealth(h) }) }
    run()
    const timer = setInterval(run, 30000)
    window.addEventListener('focus', run)
    return () => { ctrl.abort(); clearInterval(timer); window.removeEventListener('focus', run) }
  }, [])
  return health
}
