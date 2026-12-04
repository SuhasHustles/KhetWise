import { Link } from 'react-router-dom'
import { BadgeCheck, FlaskConical, Info } from 'lucide-react'
import { MONTHS } from '../services/weatherService.js'

const SOIL = {
  manual: 'Typed in by you.',
  'soil-health-card': 'Read from your Soil Health Card and checked by you.',
  edited: 'Filled in earlier, then changed by you.',
  sample: 'Sample values, not from your field.',
}
const WEATHER = {
  manual: 'Typed in by you.',
  edited: 'Filled in from your location, then changed by you.',
  sample: 'Sample values, not from your field.',
}

/** States where each group of inputs came from. Works from the live store or a saved entry. */
export default function ProvenanceNotice({ provenance, compact = false }) {
  const { sources, soilMeta, weatherMeta } = provenance ?? {}
  if (!sources || (!sources.soil && !sources.weather)) return null
  const unitList = soilMeta?.units && Object.entries(soilMeta.units).filter(([, u]) => u).map(([k, u]) => `${k === 'ph' ? 'pH' : k}: ${u}`).join(', ')
  const weatherText = sources.weather === 'open-meteo' && weatherMeta
    ? `Average of ${weatherMeta.startYear}–${weatherMeta.endYear}, ${weatherMeta.months.map((m) => MONTHS[m - 1]).join(', ')}, near ${weatherMeta.place}. An estimate from Open-Meteo reanalysis data, not a weather-station reading.`
    : WEATHER[sources.weather]
  const rows = [['Soil', sources.soil, SOIL[sources.soil] ?? '', sources.soil === 'soil-health-card' && unitList ? `Units on the card: ${unitList}.` : null],
    ['Weather', sources.weather, weatherText ?? '', null]].filter((r) => r[1])
  return (
    <div className={`rounded-xl border border-line bg-white ${compact ? 'p-3' : 'p-4'} text-sm`} aria-label="Where your values came from">
      <p className="mb-2 flex items-center gap-1.5 font-semibold"><Info className="size-4 text-leaf-700" aria-hidden />Where these values came from</p>
      <ul className="space-y-1.5">
        {rows.map(([label, src, text, extra]) => (
          <li key={label} className="flex gap-2">
            {src === 'soil-health-card' ? <BadgeCheck className="mt-0.5 size-4 shrink-0 text-leaf-700" aria-hidden /> : src === 'sample' ? <FlaskConical className="mt-0.5 size-4 shrink-0 text-turmeric" aria-hidden /> : <span className="mt-1.5 size-2 shrink-0 rounded-full bg-muted/50" />}
            <span><strong>{label}:</strong> {text}{extra && <span className="text-muted"> {extra}</span>}</span>
          </li>
        ))}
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
