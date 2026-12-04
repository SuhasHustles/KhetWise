import { useState } from 'react'
import { Droplets, Search, X } from 'lucide-react'
import CropNotes from '../components/CropNotes.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RangeRuler from '../components/RangeRuler.jsx'
import { FIELDS } from '../config/fields.js'
import { ALL_CROPS, CATEGORIES } from '../data/cropInfo.js'
import { SEASONS, WATER_LEVELS } from '../data/cropAgronomy.js'
import { filterCrops } from '../utils/cropFilter.js'

const TONE = { Cereal: 'bg-turmeric-100 text-turmeric-900', Pulse: 'bg-[#f1e6dc] text-loam', Fruit: 'bg-[#fbe4e2] text-[#8d2f2a]', Commercial: 'bg-[#dfeef5] text-[#1f5876]' }
const INITIAL = { query: '', category: 'All', season: 'All', water: 'All' }

function Chips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted">{label}</span>
      {['All', ...options].map((o) => <button key={o} type="button" className="chip min-h-11" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  )
}

export default function Crops() {
  const [f, setF] = useState(INITIAL)
  const [open, setOpen] = useState(null)
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }))
  const shown = filterCrops(ALL_CROPS, f)
  const filtered = JSON.stringify(f) !== JSON.stringify(INITIAL)

  return (
    <>
      <PageHeader title="Crop explorer">General growing notes for the {ALL_CROPS.length} crops the model knows, with the ranges seen in the training data shown separately.</PageHeader>
      <div className="mb-5 space-y-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label="Search crops" placeholder="Search by crop, soil or season" value={f.query} onChange={(e) => set('query')(e.target.value)} className="input min-h-11 pl-10" />
        </div>
        <Chips label="Type" options={CATEGORIES} value={f.category} onChange={set('category')} />
        <Chips label="Season" options={SEASONS} value={f.season} onChange={set('season')} />
        <Chips label="Water need" options={WATER_LEVELS} value={f.water} onChange={set('water')} />
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted" role="status" aria-live="polite">Showing {shown.length} of {ALL_CROPS.length} crops</p>
          {filtered && <button type="button" className="btn btn-ghost min-h-11 py-2" onClick={() => setF(INITIAL)}><X className="size-4" aria-hidden />Clear filters</button>}
        </div>
      </div>

      {shown.length === 0 && (
        <div className="panel border-dashed p-8 text-center">
          <p className="font-semibold">No crops match these filters</p>
          <p className="mt-1 text-sm text-muted">Try a different search or remove a filter.</p>
          <button type="button" className="btn btn-primary mt-4" onClick={() => setF(INITIAL)}>Clear filters</button>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((c) => (
          <li key={c.key}>
            <button type="button" onClick={() => setOpen(c)} className="panel group flex h-full w-full flex-col items-start p-4 text-left transition hover:-translate-y-0.5 hover:border-leaf-600 hover:shadow-lg hover:shadow-paddy-900/10">
              <span className={`grid size-12 place-items-center rounded-xl ${TONE[c.category]}`}><c.Icon className="size-6" aria-hidden /></span>
              <span className="mt-3 font-display text-lg font-semibold">{c.name}</span>
              <span className="text-xs text-muted">{c.category} · {c.agro?.seasons.join(', ') ?? c.season}</span>
              <span className="mt-2 flex items-center gap-1 text-xs text-muted"><Droplets className="size-3.5" aria-hidden />Water: {c.agro?.waterLevels.join(' to ') ?? c.water}</span>
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <Modal title={open.name} onClose={() => setOpen(null)}>
          <div className="space-y-6 p-5">
            <section aria-labelledby="agro-h">
              <h3 id="agro-h" className="mb-3 font-semibold">Growing notes (general agronomy)</h3>
              <CropNotes crop={open} />
            </section>
            <section aria-labelledby="data-h" className="border-t border-line pt-5">
              <h3 id="data-h" className="font-semibold">Ranges in the training data</h3>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-muted">These come from {open.profile.count} {open.name.toLowerCase()} records in the dataset used to train the model, not from field trials. The band covers the middle 90% of those records. N, P and K units are not defined in the dataset.</p>
              <div className="space-y-4">{FIELDS.map((fl) => <RangeRuler key={fl.key} field={fl} stats={open.profile[fl.key]} />)}</div>
            </section>
          </div>
        </Modal>
      )}
    </>
  )
}
