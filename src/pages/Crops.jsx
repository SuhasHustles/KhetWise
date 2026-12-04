import { useState } from 'react'
import { Search } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RangeRuler from '../components/RangeRuler.jsx'
import { FIELDS } from '../config/fields.js'
import { ALL_CROPS, CATEGORIES } from '../data/cropInfo.js'
import { formatNumber } from '../utils/format.js'

const TONE = { Cereal: 'bg-turmeric-100 text-turmeric-900', Pulse: 'bg-[#f1e6dc] text-loam', Fruit: 'bg-[#fbe4e2] text-[#8d2f2a]', Commercial: 'bg-[#dfeef5] text-[#1f5876]' }

export default function Crops() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [open, setOpen] = useState(null)
  const shown = ALL_CROPS.filter((c) => (category === 'All' || c.category === category) && c.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <PageHeader title="Crop library">Growing notes and typical conditions for the {ALL_CROPS.length} crops in the reference data.</PageHeader>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label="Search crops" placeholder="Search crops" value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          {['All', ...CATEGORIES].map((c) => <button key={c} type="button" className="chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
      </div>
      {shown.length === 0 && <p className="text-muted">No crops match. Try another name or category.</p>}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((c) => (
          <li key={c.key}>
            <button type="button" onClick={() => setOpen(c)} className="panel group flex h-full w-full flex-col items-start p-4 text-left transition hover:-translate-y-0.5 hover:border-leaf-600 hover:shadow-lg hover:shadow-paddy-900/10">
              <span className={`grid size-12 place-items-center rounded-xl ${TONE[c.category]}`}><c.Icon className="size-6" aria-hidden /></span>
              <span className="mt-3 font-display text-lg font-semibold">{c.name}</span>
              <span className="text-xs text-muted">{c.category}</span>
              <span className="mt-3 text-sm text-muted">{formatNumber(Math.round(c.profile.rainfall.median))} mm rain, {formatNumber(Math.round(c.profile.temperature.median))} °C</span>
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <Modal title={open.name} onClose={() => setOpen(null)}>
          <div className="space-y-5 p-5">
            <p className="text-sm leading-relaxed">{open.summary}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-mist p-3"><dt className="text-xs text-muted">Season</dt><dd className="font-semibold">{open.season}</dd></div>
              <div className="rounded-xl bg-mist p-3"><dt className="text-xs text-muted">Water need</dt><dd className="font-semibold">{open.water}</dd></div>
            </dl>
            <p className="rounded-xl bg-leaf-50 p-3 text-sm">{open.tip}</p>
            <h3 className="font-semibold">Conditions in the reference data</h3>
            {FIELDS.map((f) => <RangeRuler key={f.key} field={f} stats={open.profile[f.key]} />)}
          </div>
        </Modal>
      )}
    </>
  )
}
