import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, FlaskConical, Info, Printer, TriangleAlert } from 'lucide-react'
import AlternativesList from '../components/AlternativesList.jsx'
import { useHistoryEntry } from '../hooks/useHistory.js'
import { DATASET_UNITS_NOTE } from '../content/soilTesting.js'
import { RANGE_STATUS_TEXT, REPORT_DEMO_NOTE, REPORT_DISCLAIMER, REPORT_MODEL_NOTE, REPORT_PRECAUTIONS, REPORT_UNITS, REPORT_UNKNOWN_SOURCE_NOTE } from '../content/report.js'
import { buildReport } from '../utils/reportModel.js'
import { formatDate, formatNumber, formatPercent } from '../utils/format.js'

function ReadingsTable({ rows, caption }) {
  if (rows.length === 0) return <p className="text-sm text-muted">No values were saved for this group.</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="border-b border-line text-xs text-muted">
          <th scope="col" className="py-2 pr-3 font-medium">Reading</th>
          <th scope="col" className="py-2 pr-3 font-medium">Value as entered</th>
          <th scope="col" className="py-2 pr-3 font-medium">Unit</th>
          <th scope="col" className="py-2 font-medium">Ranges in the training data</th>
        </tr></thead>
        <tbody className="divide-y divide-line align-top">
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row" className="py-2 pr-3 font-medium">{r.label}</th>
              <td className="py-2 pr-3 tabular-nums font-semibold">{formatNumber(r.value)}</td>
              <td className="py-2 pr-3 text-muted">{REPORT_UNITS[r.key]}</td>
              <td className="py-2 text-muted">
                {r.range ? <>{formatNumber(r.range.low)} to {formatNumber(r.range.high)}<br /><span className={r.status === 'within' ? '' : 'font-semibold text-turmeric-900'}>{RANGE_STATUS_TEXT[r.status]}</span></> : RANGE_STATUS_TEXT.unknown}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const Section = ({ n, title, children }) => (
  <section className="break-inside-avoid border-t border-line pt-5 first:border-0 first:pt-0">
    <h2 className="mb-3 text-lg font-semibold">{n}. {title}</h2>
    {children}
  </section>
)

export default function Report() {
  const { id } = useParams()
  const entry = useHistoryEntry(id)

  if (!entry) {
    return (
      <div className="panel p-8 text-center" role="status">
        <FileText className="mx-auto size-10 text-leaf-600" aria-hidden />
        <h1 className="mt-3 text-2xl font-semibold">Report not found</h1>
        <p className="mx-auto mt-2 max-w-md text-muted">Reports are built from recommendations saved on this device. This one may have been deleted, or it was created on another device or browser.</p>
        <Link to="/history" className="btn btn-primary mt-5">Go to History</Link>
      </div>
    )
  }

  const r = buildReport(entry)
  const { crop } = r
  const heading = r.isDemo ? 'Demo estimate (not a model prediction)' : r.status === 'unknown' ? 'Result (origin not recorded)' : 'Recommended crop'

  return (
    <>
      <div className="no-print mb-5 flex flex-wrap items-center gap-3">
        <Link to="/history" className="btn btn-ghost"><ArrowLeft className="size-4" aria-hidden />History</Link>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer className="size-4" aria-hidden />Print or save as PDF</button>
        <p className="w-full text-xs text-muted">To get a PDF, choose “Save as PDF” as the printer in the print window. The report is built on this device and nothing is uploaded.</p>
      </div>

      <article className="report panel space-y-6 p-5 sm:p-8 print:rounded-none print:border-0 print:p-0" data-demo={r.isDemo ? 'true' : 'false'} aria-label="Crop recommendation report">
        <header className="border-b-2 border-paddy-900 pb-4">
          <p className="text-sm font-semibold text-leaf-700">KhetWise crop recommendation report</p>
          <p className="mt-1 text-xs text-muted">Generated {formatDate(r.createdAt)} · Report ID {r.id}</p>
        </header>

        {r.isDemo && <p className="flex gap-2.5 rounded-xl border-2 border-red-700 bg-red-50 p-4 text-sm font-semibold text-red-900"><FlaskConical className="mt-0.5 size-5 shrink-0" aria-hidden />{REPORT_DEMO_NOTE}</p>}
        {r.status === 'unknown' && <p className="flex gap-2.5 rounded-xl bg-turmeric-100 p-3.5 text-sm text-turmeric-900"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{REPORT_UNKNOWN_SOURCE_NOTE}</p>}

        <Section n={1} title="Summary">
          <p className="text-sm text-muted">{heading}</p>
          <p className="font-display text-4xl font-bold">{crop.name}</p>
          {crop.known && <p className="text-sm text-muted">{crop.category} crop</p>}
          <p className="mt-3 text-sm">
            {r.confidence !== null
              ? <>{r.isDemo ? 'Demo match score' : 'Model confidence'}: <strong className="tabular-nums">{formatPercent(r.confidence)}</strong>. {r.isDemo ? 'This is not a probability from a trained model.' : 'This is the model’s own score for this crop, not a chance of success in the field.'}</>
              : 'The backend did not provide a confidence value for this result.'}
          </p>
          {r.model && <p className="mt-1 text-sm text-muted">Model: {r.model}</p>}
        </Section>

        <Section n={2} title="Soil information"><ReadingsTable rows={r.soilRows} caption="Soil readings" /></Section>
        <Section n={3} title="Weather information"><ReadingsTable rows={r.weatherRows} caption="Weather readings" /></Section>

        <Section n={4} title="Where the values came from">
          {r.hasProvenance ? (
            <ul className="space-y-1.5 text-sm">
              {r.provenance.map((p) => <li key={p.group}><strong>{p.group === 'soil' ? 'Soil' : 'Weather'}:</strong> {p.text}{p.extra && <span className="text-muted"> {p.extra}</span>}</li>)}
            </ul>
          ) : <p className="text-sm text-muted">The source of these values was not recorded. This result was saved by an earlier version of KhetWise, so do not assume the values are lab measurements.</p>}
          <p className="mt-2 text-xs text-muted">Values are shown exactly as entered. Estimated values (such as climate averages) are not laboratory or field measurements.</p>
        </Section>

        <Section n={5} title="Alternatives">
          {r.alternatives.length > 0 || r.confidence !== null
            ? <AlternativesList top={{ crop: entry.result.crop, confidence: r.confidence }} alternatives={r.alternatives} demo={r.isDemo} light />
            : <p className="text-sm text-muted">No alternative crops were saved with this result.</p>}
        </Section>

        <Section n={6} title="Why this recommendation">
          <p className="text-sm leading-relaxed">
            {r.fit.total === 0 ? 'No readings were saved, so the fit cannot be described.'
              : <>{r.fit.within} of your {r.fit.total} readings fall within the range of {crop.name.toLowerCase()} records in the training data{r.fit.outside.length > 0 && <>; {r.fit.outside.map((o) => `${o.label} is ${o.status} that range`).join(', ')}</>}.
                {' '}“Range” here means the middle 90% of that crop’s records in the dataset.</>}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{r.isDemo ? 'The demo service scores crops by how close your values are to each crop’s average in the reference data.' : REPORT_MODEL_NOTE}</p>
        </Section>

        <Section n={7} title="About this crop">
          {crop.known ? (
            <>
              <p className="text-sm leading-relaxed">{crop.summary}</p>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-muted">Typical season</dt><dd className="font-semibold">{crop.season}</dd></div>
                <div><dt className="text-xs text-muted">Water need</dt><dd className="font-semibold">{crop.water}</dd></div>
              </dl>
              <p className="mt-3 text-sm"><strong>Note:</strong> {crop.tip}</p>
              <p className="mt-2 text-xs text-muted">General background. Seasons and practice vary by region and variety.</p>
            </>
          ) : <p className="flex gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />No background notes are available for this crop.</p>}
        </Section>

        <Section n={8} title="Precautions">
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">{REPORT_PRECAUTIONS.map((p) => <li key={p}>{p}</li>)}</ul>
        </Section>

        <Section n={9} title="Units caution">
          <p className="text-sm leading-relaxed">{DATASET_UNITS_NOTE}</p>
        </Section>

        <footer className="break-inside-avoid rounded-xl border border-line bg-mist p-4 text-sm leading-relaxed print:bg-white">
          <p className="font-semibold">Disclaimer</p>
          <p className="mt-1">{REPORT_DISCLAIMER}</p>
        </footer>
      </article>
    </>
  )
}
