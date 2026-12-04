import { Link } from 'react-router-dom'
import { BadgeCheck, FlaskConical, Info } from 'lucide-react'
import { describeProvenance } from '../utils/provenance.js'

/** States where each group of inputs came from. Works from the live store or a saved entry. */
export default function ProvenanceNotice({ provenance, compact = false }) {
  const rows = describeProvenance(provenance)
  if (rows.length === 0) return null
  return (
    <div className={`rounded-xl border border-line bg-white ${compact ? 'p-3' : 'p-4'} text-sm`} aria-label="Where your values came from">
      <p className="mb-2 flex items-center gap-1.5 font-semibold"><Info className="size-4 text-leaf-700" aria-hidden />Where these values came from</p>
      <ul className="space-y-1.5">
        {rows.map(({ group, source: src, text, extra }) => {
          const label = group === 'soil' ? 'Soil' : 'Weather'
          return (
          <li key={label} className="flex gap-2">
            {src === 'soil-health-card' ? <BadgeCheck className="mt-0.5 size-4 shrink-0 text-leaf-700" aria-hidden /> : src === 'sample' ? <FlaskConical className="mt-0.5 size-4 shrink-0 text-turmeric" aria-hidden /> : <span className="mt-1.5 size-2 shrink-0 rounded-full bg-muted/50" />}
            <span><strong>{label}:</strong> {text}{extra && <span className="text-muted"> {extra}</span>}</span>
          </li>
          )
        })}
      </ul>
    </div>
  )
}

export function SoilTestPrompt() {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-leaf-50 p-3.5 text-sm">
      <span>Do not have soil test values?</span>
      <Link to="/soil" className="font-semibold text-leaf-700 underline underline-offset-4">Go to Soil test</Link>
      <span className="text-muted">to enter a report, upload your card, or learn how to get one.</span>
    </p>
  )
}
