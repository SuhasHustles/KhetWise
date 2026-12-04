import { Link } from 'react-router-dom'
import { CalendarDays, Droplets, FileText, FlaskConical, Info, Lightbulb } from 'lucide-react'
import { FIELDS } from '../config/fields.js'
import { getCrop } from '../data/cropInfo.js'
import { formatDate, formatNumber, formatPercent } from '../utils/format.js'
import { DATASET_UNITS_NOTE } from '../content/soilTesting.js'
import CropNotes from './CropNotes.jsx'
import AlternativesList from './AlternativesList.jsx'
import FieldArt from './FieldArt.jsx'
import ProvenanceNotice from './ProvenanceNotice.jsx'
import RangeRuler from './RangeRuler.jsx'

export default function ResultCard({ entry, stale }) {
  const { result, inputs, createdAt } = entry
  const crop = getCrop(result.crop)
  const demo = result.source === 'demo'
  const hasConfidence = typeof result.confidence === 'number'

  return (
    <article className="panel animate-rise overflow-hidden" aria-label="Recommendation result">
      {stale && <p role="status" className="bg-turmeric-100 px-5 py-2.5 text-sm font-medium text-turmeric-900">You changed the inputs. Get a new recommendation to update this result.</p>}

      <div className="relative bg-paddy-900 text-white">
        <div className="relative z-10 p-6 pb-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-white/70">{demo ? 'Demo estimate (not a model prediction)' : 'Recommended crop'}</p>
              <h2 className="mt-1 text-4xl font-bold sm:text-5xl">{crop.name}</h2>
              {crop.known && <p className="mt-2 text-sm text-shoot">{crop.category} crop</p>}
            </div>
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-shoot text-paddy-950"><crop.Icon className="size-8" aria-hidden /></span>
          </div>
          {hasConfidence ? (
            <div className="mt-5">
              <div className="flex justify-between text-sm">
                <span>{demo ? 'Demo match score' : 'Model confidence'}</span>
                <span className="font-bold tabular-nums">{formatPercent(result.confidence)}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full origin-left animate-grow rounded-full bg-shoot" style={{ width: `${result.confidence * 100}%` }} />
              </div>
            </div>
          ) : <p className="mt-5 text-sm text-white/70">The backend did not provide a confidence value.</p>}
        </div>
        <FieldArt className="block h-20 w-full" />
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {demo && (
          <p className="flex gap-2.5 rounded-xl bg-turmeric-100 p-3.5 text-sm text-turmeric-900">
            <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
            This came from the temporary demo service, which compares your values with crop averages. Connect your backend to see your model's prediction.
          </p>
        )}

        {(result.alternatives?.length > 0) && (
          <section>
            <h3 className="mb-3 text-base font-semibold">Ranked candidates</h3>
            <AlternativesList top={{ crop: result.crop, confidence: hasConfidence ? result.confidence : null }} alternatives={result.alternatives} demo={demo} />
          </section>
        )}

        {entry.provenance && <ProvenanceNotice provenance={entry.provenance} />}

        <section>
          <h3 className="mb-2 text-base font-semibold">About this crop</h3>
          {crop.known ? (<>
            <p className="text-sm leading-relaxed text-muted">{crop.summary}</p>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-mist p-3"><dt className="flex items-center gap-1.5 text-xs text-muted"><CalendarDays className="size-3.5" aria-hidden />Season</dt><dd className="mt-1 text-sm font-semibold">{crop.season}</dd></div>
              <div className="rounded-xl bg-mist p-3"><dt className="flex items-center gap-1.5 text-xs text-muted"><Droplets className="size-3.5" aria-hidden />Water need</dt><dd className="mt-1 text-sm font-semibold">{crop.water}</dd></div>
            </dl>
            <p className="mt-3 flex gap-2 text-sm"><Lightbulb className="mt-0.5 size-4 shrink-0 text-turmeric" aria-hidden />{crop.tip}</p>
            {crop.agro && (
              <details className="mt-3 rounded-xl border border-line p-3">
                <summary className="min-h-8 text-sm font-semibold">Full growing notes</summary>
                <div className="mt-3"><CropNotes crop={crop} /></div>
              </details>
            )}
          </>) : (
            <p className="flex gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />No notes for this crop yet. Add it in src/data/cropInfo.js.</p>
          )}
        </section>

        <section>
          <h3 className="text-base font-semibold">{crop.profile ? 'Your inputs against this crop' : 'Your inputs'}</h3>
          {crop.profile ? (<>
            <p className="mb-4 mt-1 text-xs text-muted">Ranges in the training data: the shaded band covers the middle 90% of {crop.name.toLowerCase()} records in the dataset. The dark pin is your value.</p>
            <div className="space-y-4">
              {FIELDS.filter((f) => inputs[f.key] !== undefined).map((f) => <RangeRuler key={f.key} field={f} stats={crop.profile[f.key]} value={inputs[f.key]} />)}
            </div>
          </>) : (
            <dl className="mt-3 grid grid-cols-2 gap-3">
              {FIELDS.map((f) => <div key={f.key} className="rounded-xl bg-mist p-3"><dt className="text-xs text-muted">{f.label}</dt><dd className="font-semibold">{formatNumber(inputs[f.key])}</dd></div>)}
            </dl>
          )}
        </section>

        <p className="flex gap-2 text-xs leading-relaxed text-muted"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />{DATASET_UNITS_NOTE}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-muted">Generated {formatDate(createdAt)}{result.model ? ` by ${result.model}` : ''}</p>
          {entry.id && <Link to={`/report/${entry.id}`} className="btn btn-ghost no-print py-2"><FileText className="size-4" aria-hidden />Open full report</Link>}
        </div>
      </div>
    </article>
  )
}
