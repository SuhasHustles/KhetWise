import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Info } from 'lucide-react'
import { FIELDS } from '../../config/fields.js'
import { DATASET_UNITS_NOTE, READING_HELP } from '../../content/soilTesting.js'
import { inputStore } from '../../state/inputStore.js'
import { validateField } from '../../utils/validation.js'

export const SOIL_FIELDS = FIELDS.filter((f) => f.group === 'soil')

/** Soil values typed by the farmer from a lab report. Also used to correct card readings. */
export default function ManualSoilEntry() {
  const navigate = useNavigate()
  const [vals, setVals] = useState(() => Object.fromEntries(SOIL_FIELDS.map((f) => [f.key, inputStore.get().values[f.key] ?? ''])))
  const [touched, setTouched] = useState(false)
  const checks = Object.fromEntries(SOIL_FIELDS.map((f) => [f.key, validateField(f, vals[f.key])]))
  const ok = SOIL_FIELDS.every((f) => !checks[f.key].error)

  const submit = (e) => {
    e.preventDefault()
    setTouched(true)
    if (!ok) return document.getElementById(`soil-${SOIL_FIELDS.find((f) => checks[f.key].error).key}`)?.focus()
    inputStore.setSoil(vals, { source: 'manual', units: null })
    navigate('/recommend')
  }

  return (
    <form onSubmit={submit} noValidate className="panel space-y-6 p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Type the values from your soil test report</h2>
        <p className="mt-1 text-sm text-muted">Enter numbers exactly as printed on the report from the laboratory. Do not guess: soil nutrients cannot be judged by looking at the soil.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {SOIL_FIELDS.map((f) => {
          const help = READING_HELP.find((h) => h.key === f.key)
          const err = touched ? checks[f.key].error : undefined
          const Icon = f.icon
          return (
            <div key={f.key} className="rounded-2xl border border-line p-4">
              <label htmlFor={`soil-${f.key}`} className="flex items-center gap-2 text-base font-semibold"><Icon className="size-5 text-loam" aria-hidden />{help.title}</label>
              <p className="mt-1 text-sm text-muted">{help.plain}</p>
              <p className="mt-1 text-xs text-muted">{help.where}</p>
              <input id={`soil-${f.key}`} type="number" inputMode="decimal" step="any" value={vals[f.key]} aria-invalid={Boolean(err)} aria-describedby={`soil-${f.key}-msg`}
                onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} onWheel={(e) => e.currentTarget.blur()}
                className={`input mt-3 text-lg tabular-nums ${err ? 'border-red-600! bg-red-50' : ''}`} />
              <p id={`soil-${f.key}-msg`} aria-live="polite" className={`mt-1.5 text-xs ${err ? 'font-medium text-red-700' : checks[f.key].warning ? 'text-turmeric-900' : 'text-muted'}`}>{err ?? checks[f.key].warning ?? f.hint}</p>
            </div>
          )
        })}
      </div>
      <p className="flex gap-2.5 rounded-xl bg-turmeric-100 p-3.5 text-sm text-turmeric-900"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{DATASET_UNITS_NOTE}</p>
      <button type="submit" className="btn btn-primary w-full py-4 text-base sm:w-auto">Continue to weather and recommendation <ArrowRight className="size-5" aria-hidden /></button>
    </form>
  )
}
