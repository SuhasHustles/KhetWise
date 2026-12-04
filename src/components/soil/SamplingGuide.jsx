import { ExternalLink, Info } from 'lucide-react'
import { LAB_FIRST_NOTE, OFFICE_ADVICE, RESOURCES, SAMPLING_STEPS } from '../../content/soilTesting.js'
import { ART } from './Illustrations.jsx'

export default function SamplingGuide() {
  return (
    <div className="space-y-6">
      <p className="flex gap-2.5 rounded-xl bg-leaf-50 p-4 text-sm"><Info className="mt-0.5 size-4 shrink-0 text-leaf-700" aria-hidden />{LAB_FIRST_NOTE}</p>
      <ol className="space-y-5">
        {SAMPLING_STEPS.map((s, i) => {
          const Art = ART[s.art]
          return (
            <li key={s.id} className="panel grid gap-5 p-5 sm:grid-cols-[15rem_1fr] sm:p-6">
              <div className="overflow-hidden rounded-2xl"><Art /></div>
              <div>
                <h3 className="flex items-center gap-3 text-xl font-semibold"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-paddy-900 text-base text-shoot">{i + 1}</span>{s.title}</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed marker:text-leaf-600">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </li>
          )
        })}
      </ol>

      <section className="panel p-5 sm:p-6">
        <h3 className="text-xl font-semibold">Where to find a lab or office</h3>
        <p className="mt-2 text-sm text-muted">KhetWise does not list lab addresses, fees or opening times because they change. Use these official sources.</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {RESOURCES.map((r) => (
            <li key={r.url} className="rounded-xl border border-line p-4">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-leaf-700 underline underline-offset-4">{r.name}<ExternalLink className="size-4" aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>
              <p className="mt-2 text-sm text-muted">{r.use}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed">{OFFICE_ADVICE}</p>
      </section>
    </div>
  )
}
