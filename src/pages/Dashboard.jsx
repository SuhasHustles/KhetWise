import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Database, History, Microscope, Sprout, Wheat } from 'lucide-react'
import FieldArt from '../components/FieldArt.jsx'
import HeroExplorer from '../components/HeroExplorer.jsx'
import { FIELDS } from '../config/fields.js'
import { getCrop, profiles } from '../data/cropInfo.js'
import { useHistory } from '../hooks/useHistory.js'
import { isDemoMode } from '../services/apiConfig.js'
import { formatDate, formatNumber } from '../utils/format.js'

// Loaded separately so the charting library does not slow the first paint.
const CropComparisonChart = lazy(() => import('../components/charts/CropComparisonChart.jsx'))

const STEPS = [
  ['Get your soil values', 'Type them from a lab report, upload your Soil Health Card, or learn how to get a soil test. Fill the weather from your location.'],
  ['The model compares patterns', 'Your values go to a classifier that has learned, from labelled records, which conditions go with which crop.'],
  ['Read the recommendation', 'See the suggested crop, the confidence when the model provides it, and how your values compare with that crop.'],
]

export default function Dashboard() {
  const history = useHistory()
  const counts = history.reduce((m, e) => { const n = getCrop(e.result.crop).name; m[n] = (m[n] ?? 0) + 1; return m }, {})
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  const stats = [
    [Database, 'Reference records', formatNumber(profiles.meta.records), 'Labelled soil and weather samples'],
    [Wheat, 'Crops covered', profiles.meta.crops, 'Cereals, pulses, fruits and more'],
    [BarChart3, 'Model inputs', FIELDS.length, FIELDS.map((f) => f.short).join(', ')],
    [History, 'Your recommendations', history.length, top ? `Most frequent: ${top[0]}` : 'Saved in this browser'],
  ]

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-paddy-900 text-white">
        <div className="relative z-10 grid gap-8 p-6 pb-10 sm:p-9 sm:pb-20 xl:grid-cols-[1.1fr_1fr]">
          <div className="self-center">
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">Find the crop your soil is ready for</h1>
            <p className="mt-5 max-w-md text-white/80">KhetWise recommends crops from soil nutrients, pH, rainfall and temperature, using patterns mined from a labelled agricultural dataset.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/soil" className="btn btn-accent text-base"><Microscope className="size-5" aria-hidden />Start with your soil test</Link>
              <Link to="/recommend" className="btn bg-white/10 text-base text-white hover:bg-white/20"><Sprout className="size-5" aria-hidden />Get a recommendation</Link>
              <Link to="/guide" className="btn bg-white/10 text-white hover:bg-white/20">Understand the inputs</Link>
            </div>
          </div>
          <HeroExplorer />
        </div>
        <FieldArt className="absolute inset-x-0 bottom-0 h-28 w-full opacity-70" />
      </section>

      <section aria-label="Statistics" className="panel grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4">
        {stats.map(([Icon, label, value, note]) => (
          <div key={label} className="bg-white p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-muted"><Icon className="size-4 text-leaf-600" aria-hidden />{label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-muted">{note}</p>
          </div>
        ))}
      </section>

      <section className="py-4">
        <h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-4 border-leaf-600 pt-4">
              <h3 className="flex items-center gap-3 text-lg font-semibold"><span className="grid size-8 place-items-center rounded-full bg-paddy-900 text-sm text-shoot">{i + 1}</span>{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Suspense fallback={<div className="panel h-[44rem] animate-pulse" />}><CropComparisonChart /></Suspense>
        <section className="panel p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Recent recommendations</h2>
          {history.length === 0 ? (
            <div className="mt-4 rounded-xl bg-mist p-5 text-sm text-muted">
              <p>Nothing here yet. Your results are saved automatically.</p>
              <Link to="/recommend" className="mt-3 inline-block font-semibold text-leaf-700 underline underline-offset-4">Run your first recommendation</Link>
            </div>
          ) : (<>
            <ul className="mt-3 divide-y divide-line">
              {history.slice(0, 6).map((e) => {
                const crop = getCrop(e.result.crop)
                return (
                  <li key={e.id}>
                    <Link to="/recommend" state={{ entry: e }} className="flex items-center gap-3 rounded-lg py-3 transition hover:bg-leaf-50">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf-100 text-leaf-700"><crop.Icon className="size-5" aria-hidden /></span>
                      <span className="min-w-0"><span className="block font-semibold">{crop.name}{e.result.source === 'demo' && <span className="ml-2 rounded-full bg-turmeric-100 px-2 py-0.5 text-[11px] text-turmeric-900">Demo</span>}</span><span className="block text-xs text-muted">{formatDate(e.createdAt)}</span></span>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <Link to="/history" className="mt-3 inline-block text-sm font-semibold text-leaf-700 underline underline-offset-4">View all history</Link>
          </>)}
          {isDemoMode && <p className="mt-5 border-t border-line pt-4 text-xs text-muted">The app is in demo mode. Set VITE_API_BASE_URL to connect your model.</p>}
        </section>
      </div>
    </div>
  )
}
