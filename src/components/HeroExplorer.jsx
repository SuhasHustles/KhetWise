import { useState } from 'react'
import { FIELDS } from '../config/fields.js'
import { ALL_CROPS, getCrop } from '../data/cropInfo.js'
import RangeRuler from './RangeRuler.jsx'

const FEATURED = ['rice', 'chickpea', 'cotton', 'grapes']

export default function HeroExplorer() {
  const [key, setKey] = useState('rice')
  const crop = getCrop(key)
  return (
    <div className="rounded-2xl bg-paddy-800 p-5 shadow-2xl shadow-paddy-950/40 ring-1 ring-white/15">
      <label className="flex flex-wrap items-center justify-between gap-2 font-display text-lg font-semibold">
        What does a crop like?
        <select value={key} onChange={(e) => setKey(e.target.value)} className="rounded-lg bg-white px-3 py-1.5 font-sans text-sm text-ink">
          {ALL_CROPS.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
        </select>
      </label>
      <div className="mt-3 flex gap-2">
        {FEATURED.map((k) => (
          <button key={k} type="button" aria-pressed={k === key} onClick={() => setKey(k)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${k === key ? 'bg-shoot text-paddy-950' : 'bg-white/10 hover:bg-white/20'}`}>
            {getCrop(k).name}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-3.5">
        {FIELDS.map((f) => <RangeRuler key={f.key} field={f} stats={crop.profile?.[f.key]} dark />)}
      </div>
    </div>
  )
}
