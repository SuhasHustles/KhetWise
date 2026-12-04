import { getCrop } from '../data/cropInfo.js'
import { formatPercent } from '../utils/format.js'

/**
 * Ranked list with bars. Only shows scores the model actually returned; a missing score shows
 * "no score" and no bar. Bar length is the score itself (0 to 100%), not rescaled.
 */
export default function AlternativesList({ top, alternatives = [], demo = false, light = false }) {
  const items = [{ crop: top.crop, confidence: top.confidence, top: true }, ...alternatives]
  const label = demo ? 'match score' : 'model score'
  return (
    <div>
      <ol className="space-y-3" aria-label={`Crops ranked by ${label}`}>
        {items.map((a, i) => {
          const has = typeof a.confidence === 'number'
          return (
            <li key={`${a.crop}-${i}`}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className={a.top ? 'font-semibold' : ''}><span className="mr-2 inline-block w-5 text-muted tabular-nums">{i + 1}.</span>{getCrop(a.crop).name}{a.top && <span className="ml-2 text-xs font-medium text-leaf-700">recommended</span>}</span>
                <span className="tabular-nums text-muted">{has ? formatPercent(a.confidence) : 'no score'}</span>
              </div>
              {has && (
                <div className={`ml-7 mt-1.5 h-2 overflow-hidden rounded-full ${light ? 'bg-mist' : 'bg-line'}`} role="img" aria-label={`${getCrop(a.crop).name}: ${formatPercent(a.confidence)}`}>
                  <div className={`h-full rounded-full ${a.top ? 'bg-leaf-600' : 'bg-leaf-600/45'}`} style={{ width: `${Math.max(a.confidence * 100, 0.5)}%` }} />
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-xs leading-relaxed text-muted">These are {demo ? 'demo match scores, not model predictions' : 'scores returned by the model'}. They show which crops fit the patterns in the data, not guaranteed outcomes, and the list may not cover every crop.</p>
    </div>
  )
}
