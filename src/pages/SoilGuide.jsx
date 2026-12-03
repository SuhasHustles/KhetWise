import { ChevronDown } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import { FIELDS } from '../config/fields.js'
import { profiles } from '../data/cropInfo.js'
import { formatNumber } from '../utils/format.js'

const PH = [['Strongly acidic', 'below 5.5', '#c4553d'], ['Slightly acidic', '5.5 to 6.5', '#e3a72f'], ['Near neutral', '6.5 to 7.5', '#4c9a5b'], ['Alkaline', 'above 7.5', '#3b6ea8']]

export default function SoilGuide() {
  return (
    <>
      <PageHeader title="Soil guide">What each input means, how it affects crops, and the spread seen in the reference data.</PageHeader>
      <section className="panel mb-6 p-5">
        <h2 className="text-lg font-semibold">The pH scale at a glance</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {PH.map(([name, range, color]) => <li key={name} className="border-t-8 pt-2.5" style={{ borderColor: color }}><p className="text-sm font-semibold">{name}</p><p className="text-xs text-muted">pH {range}</p></li>)}
        </ul>
      </section>
      <div className="space-y-3">
        {FIELDS.map((f, i) => {
          const s = profiles.overall[f.key]
          return (
            <details key={f.key} open={i === 0} className="panel group overflow-hidden">
              <summary className="flex list-none items-center gap-3 p-5 [&::-webkit-details-marker]:hidden">
                <span className={`grid size-11 place-items-center rounded-xl ${f.group === 'soil' ? 'bg-[#f1e6dc] text-loam' : 'bg-[#dfeef5] text-rain'}`}><f.icon className="size-5" aria-hidden /></span>
                <h2 className="flex-1 text-lg font-semibold">{f.label}</h2>
                <ChevronDown className="size-5 text-muted transition group-open:rotate-180" aria-hidden />
              </summary>
              <div className="grid animate-rise gap-5 border-t border-line p-5 md:grid-cols-[1.6fr_1fr]">
                <div className="max-w-prose text-sm leading-relaxed">
                  <p>{f.about}</p>
                  <h3 className="mb-1 mt-4 font-semibold">If your value is off</h3>
                  <p className="text-muted">{f.raise} Confirm doses with a soil test and a local agriculture officer.</p>
                </div>
                <dl className="grid grid-cols-3 gap-2 self-start text-center md:grid-cols-1 md:text-left">
                  {[['Lowest', s.min], ['Median', s.median], ['Highest', s.max]].map(([l, v]) => <div key={l} className="rounded-xl bg-mist p-3"><dt className="text-xs text-muted">{l} in data</dt><dd className="font-display text-xl font-bold">{formatNumber(v)}</dd></div>)}
                </dl>
              </div>
            </details>
          )
        })}
      </div>
    </>
  )
}
