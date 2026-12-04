import { CalendarDays, Clock, Droplets, FlaskConical, Info, Leaf, Mountain, Sprout, Thermometer } from 'lucide-react'

const ROWS = [
  ['soil', 'Suitable soil', Mountain],
  ['nutrients', 'Nutrient requirements', FlaskConical],
  ['temperature', 'Suitable temperature', Thermometer],
  ['water', 'Water requirements', Droplets],
  ['season', 'Growing season', CalendarDays],
  ['duration', 'Approximate duration', Clock],
  ['considerations', 'Cultivation considerations', Sprout],
]

/** General agronomy notes for one crop (from getCrop). Kept apart from ranges in the training data. */
export default function CropNotes({ crop }) {
  const a = crop.agro
  if (!a) return <p className="flex gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />No agronomy notes are available for this crop yet.</p>
  return (
    <div>
      <p className="flex gap-2 text-sm leading-relaxed"><Leaf className="mt-0.5 size-4 shrink-0 text-leaf-600" aria-hidden />{a.description}</p>
      <dl className="mt-4 space-y-3">
        {ROWS.map(([key, label, Icon]) => (
          <div key={key} className="break-inside-avoid rounded-xl bg-mist p-3 print:bg-white print:p-0">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted"><Icon className="size-3.5" aria-hidden />{label}</dt>
            <dd className="mt-1 text-sm leading-relaxed">{a[key]}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-muted">General agronomy background, not taken from the training data. It varies by region, variety and management, and it contains no yield or fertiliser figures. For local advice ask your agriculture department or Krishi Vigyan Kendra (KVK).</p>
    </div>
  )
}
