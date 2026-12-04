import { AlertCircle, TriangleAlert } from 'lucide-react'
import { profiles } from '../data/cropInfo.js'

export default function ParameterField({ field, value, error, warning, onChange, onBlur }) {
  const id = `field-${field.key}`
  const ref = profiles.overall[field.key]
  const Icon = field.icon
  const numeric = Number(value)
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
        <Icon className={`size-4 ${field.group === 'soil' ? 'text-loam' : 'text-rain'}`} aria-hidden />
        {field.label}
      </label>
      <div className="relative">
        <input id={id} name={field.key} type="number" inputMode="decimal" step="any" min={field.min} max={field.max}
          value={value} placeholder={`e.g. ${Math.round(ref.median * 10) / 10}`}
          onChange={(e) => onChange(field.key, e.target.value)} onBlur={() => onBlur(field.key)}
          onWheel={(e) => e.currentTarget.blur()}
          aria-invalid={Boolean(error)} aria-describedby={`${id}-help`}
          className={`input pr-20 tabular-nums ${error ? 'border-red-600! bg-red-50' : ''}`} />
        {field.unit && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">{field.unit}</span>}
      </div>
      <input type="range" aria-label={`${field.label} slider`} min={Math.floor(ref.min)} max={Math.ceil(ref.max)} step={field.step}
        value={value === '' || !Number.isFinite(numeric) ? ref.median : numeric}
        onChange={(e) => onChange(field.key, e.target.value)} onPointerUp={() => onBlur(field.key)}
        className={`mt-2 w-full ${value === '' ? 'opacity-45' : ''}`} />
      <p id={`${id}-help`} aria-live="polite" className={`flex items-start gap-1.5 text-xs leading-relaxed ${error ? 'font-medium text-red-700' : warning ? 'text-turmeric-900' : 'text-muted'}`}>
        {error ? <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> : warning ? <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden /> : null}
        {error ?? warning ?? field.hint}
      </p>
    </div>
  )
}
