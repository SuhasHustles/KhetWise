import { useState } from 'react'
import { Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { FIELDS } from '../config/fields.js'
import { profiles } from '../data/cropInfo.js'
import { validateAll, validateField } from '../utils/validation.js'
import ParameterField from './ParameterField.jsx'

export const emptyValues = () => Object.fromEntries(FIELDS.map((f) => [f.key, '']))

// Sample inputs are the median record of a crop in the reference data.
const SAMPLES = [['rice', 'Wet paddy field'], ['chickpea', 'Cool dry season'], ['grapes', 'Rich vineyard soil'], ['coffee', 'Humid highland']]

const GROUPS = [['soil', 'Soil test'], ['weather', 'Weather']]

export default function RecommendationForm({ values, onChange, onSubmit, onReset, busy }) {
  const [touched, setTouched] = useState({})

  const blur = (key) => setTouched((t) => ({ ...t, [key]: true }))
  const set = (key, v) => onChange({ ...values, [key]: v })

  const submit = (e) => {
    e.preventDefault()
    const errors = validateAll(values)
    setTouched(Object.fromEntries(FIELDS.map((f) => [f.key, true])))
    const first = FIELDS.find((f) => errors[f.key])
    if (first) document.getElementById(`field-${first.key}`)?.focus()
    else onSubmit(values)
  }

  const fill = (crop) => {
    onChange(Object.fromEntries(FIELDS.map((f) => [f.key, String(Math.round(profiles.crops[crop][f.key].median * 10) / 10)])))
    setTouched({})
  }

  const invalid = Object.keys(validateAll(values)).filter((k) => touched[k]).length

  return (
    <form id="reading-form" onSubmit={submit} noValidate className="panel p-5 sm:p-6">
      <div className="mb-6">
        <p className="mb-2 text-sm text-muted">Try a sample reading</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLES.map(([crop, label]) => <button key={crop} type="button" className="chip" onClick={() => fill(crop)}>{label}</button>)}
        </div>
      </div>

      {GROUPS.map(([group, title]) => (
        <fieldset key={group} className="mb-7">
          <legend className="mb-4 w-full border-b border-line pb-2 font-display text-lg font-semibold">{title}</legend>
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            {FIELDS.filter((f) => f.group === group).map((f) => {
              const check = validateField(f, values[f.key])
              return <ParameterField key={f.key} field={f} value={values[f.key]} onChange={set} onBlur={blur}
                error={touched[f.key] ? check.error : undefined} warning={check.warning} />
            })}
          </div>
        </fieldset>
      ))}

      {invalid > 0 && <p role="alert" className="mb-3 text-sm font-medium text-red-700">{invalid === 1 ? '1 value needs' : `${invalid} values need`} attention.</p>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" className="btn btn-ghost" onClick={() => { onChange(emptyValues()); setTouched({}); onReset() }}>
          <RotateCcw className="size-4" aria-hidden /> Clear form
        </button>
        <button type="submit" disabled={busy} className="btn btn-primary flex-1 text-base shadow-lg shadow-leaf-600/25">
          {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Sparkles className="size-5" aria-hidden />}
          {busy ? 'Getting recommendation' : 'Get recommendation'}
        </button>
      </div>
    </form>
  )
}
