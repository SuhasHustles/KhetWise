import { ChevronDown } from 'lucide-react'
import { profiles } from '../../data/cropInfo.js'
import { GUIDE_UI } from '../../content/soilGuide.js'
import { formatNumber } from '../../utils/format.js'

export const Bullets = ({ items }) => (
  <ul className="list-disc space-y-1.5 pl-5 marker:text-leaf-600">{items.map((t) => <li key={t}>{t}</li>)}</ul>
)

/** Section wrapper. The id and tabIndex let the "On this page" buttons move focus here. */
export const GuideSection = ({ id, title, children, className = '' }) => (
  <section id={id} tabIndex={-1} aria-labelledby={`${id}-h`} className={`scroll-mt-20 outline-none ${className}`}>
    <h2 id={`${id}-h`} className="mb-3 text-xl font-semibold">{title}</h2>
    {children}
  </section>
)

/**
 * "On this page" jump buttons. With HashRouter a plain #anchor link would change the route,
 * so these scroll and move focus instead of navigating.
 */
export function Toc({ items }) {
  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ block: 'start' })
    el.focus({ preventScroll: true })
  }
  return (
    <nav aria-label={GUIDE_UI.tocLabel} className="mb-6">
      <p className="mb-2 text-xs font-medium text-muted">{GUIDE_UI.tocLabel}</p>
      <ul className="flex flex-wrap gap-2">
        {items.map(([id, label]) => <li key={id}><button type="button" className="chip min-h-11" onClick={() => go(id)}>{label}</button></li>)}
      </ul>
    </nav>
  )
}

/** Min, median and max of one input in the training data. Not a sufficiency rating. */
export function DataTiles({ field }) {
  const s = profiles.overall[field.key]
  const tiles = [[GUIDE_UI.lowest, s.min], [GUIDE_UI.median, s.median], [GUIDE_UI.highest, s.max]]
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-muted">{GUIDE_UI.rangesLabel}</p>
      <dl className="grid grid-cols-3 gap-2 text-center md:grid-cols-1 md:text-left">
        {tiles.map(([label, v]) => (
          <div key={label} className="rounded-xl bg-mist p-3"><dt className="text-xs text-muted">{label}</dt><dd className="font-display text-xl font-bold tabular-nums">{formatNumber(v)}</dd></div>
        ))}
      </dl>
      {!field.unit && field.group === 'soil' && field.key !== 'ph' && <p className="mt-2 text-xs leading-relaxed text-muted">{GUIDE_UI.unitUndefined}</p>}
      <p className="mt-2 text-xs leading-relaxed text-muted">{GUIDE_UI.rangesNotRatings}</p>
    </div>
  )
}

/** Collapsible card. Uses the native details element so it works with the keyboard and screen readers. */
export function Item({ field, open, children }) {
  return (
    <details open={open} className="panel group overflow-hidden">
      <summary className="flex min-h-14 list-none items-center gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${field.group === 'soil' ? 'bg-[#f1e6dc] text-loam' : 'bg-[#dfeef5] text-rain'}`}><field.icon className="size-5" aria-hidden /></span>
        <h3 className="flex-1 text-lg font-semibold">{field.label}</h3>
        <ChevronDown className="size-5 shrink-0 text-muted transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="animate-rise border-t border-line p-4 sm:p-5">{children}</div>
    </details>
  )
}
