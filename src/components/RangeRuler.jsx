import { formatNumber } from '../utils/format.js'
import { profiles } from '../data/cropInfo.js'

/**
 * A horizontal scale spanning the whole reference dataset. The band is the range
 * covering the middle 90% of one crop's records; the pin is the user's value.
 */
export default function RangeRuler({ field, stats, value, dark = false }) {
  const all = profiles.overall[field.key]
  const hasValue = value !== undefined && value !== null && value !== ''
  const v = Number(value)
  const lo = Math.min(all.min, hasValue ? v : all.min)
  const hi = Math.max(all.max, hasValue ? v : all.max)
  const pos = (x) => ((x - lo) / (hi - lo)) * 100
  const status = !hasValue || !stats ? null : v < stats.low ? 'Below training range' : v > stats.high ? 'Above training range' : 'Within training range'
  const unit = ['°C', 'mm', '%'].includes(field.unit) ? ` ${field.unit}` : ''
  const sub = dark ? 'text-white/65' : 'text-muted'

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">{field.label}</span>
        {hasValue && <span className="font-semibold tabular-nums">{formatNumber(v)}{unit}</span>}
      </div>
      <div className={`relative mt-2 h-2.5 rounded-full ${dark ? 'bg-white/12' : 'bg-[#e6ece1]'}`} role="img"
        aria-label={`${field.label}: ${hasValue ? `your value ${v}, ` : ''}${stats ? `range in the training data ${stats.low} to ${stats.high}` : 'no reference range'}`}>
        {stats && (
          <div className={`absolute inset-y-0 origin-left animate-grow rounded-full transition-[left,width] duration-500 ${dark ? 'bg-shoot' : 'bg-leaf-600/55'}`}
            style={{ left: `${pos(stats.low)}%`, width: `${Math.max(pos(stats.high) - pos(stats.low), 1.5)}%` }} />
        )}
        {hasValue && (
          <div className="absolute top-1/2 h-5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paddy-950 ring-2 ring-white transition-[left] duration-500" style={{ left: `${pos(v)}%` }} />
        )}
      </div>
      <div className={`mt-1.5 flex justify-between gap-2 text-xs ${sub}`}>
        <span>{stats ? `Training data: ${formatNumber(stats.low)} to ${formatNumber(stats.high)}${unit}` : 'No reference range'}</span>
        {status && <span className={status === 'Within training range' ? 'font-semibold text-leaf-700' : 'font-semibold text-turmeric-900'}>{status}</span>}
      </div>
    </div>
  )
}
