import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { FIELDS } from '../../config/fields.js'
import { ALL_CROPS } from '../../data/cropInfo.js'
import { formatNumber } from '../../utils/format.js'

function Tip({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm shadow-lg">
      <p className="font-semibold">{d.name}</p>
      <p>Median {formatNumber(d.median)}{unit ? ` ${unit}` : ''}</p>
      <p className="text-xs text-muted">Middle 90%: {formatNumber(d.low)} to {formatNumber(d.high)}</p>
    </div>
  )
}

export default function CropComparisonChart() {
  const [key, setKey] = useState('rainfall')
  const [showTable, setShowTable] = useState(false)
  const field = FIELDS.find((f) => f.key === key)
  const data = ALL_CROPS.filter((c) => c.profile).map((c) => ({ name: c.name, ...c.profile[key] })).sort((a, b) => b.median - a.median)

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-xl font-semibold">How crops differ</h2>
      <p className="mt-1 text-sm text-muted">Median {field.label.toLowerCase()} for each crop in the reference data{field.unit ? ` (${field.unit})` : ' (unit not defined in the dataset)'}.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Feature to compare">
        {FIELDS.map((f) => <button key={f.key} type="button" className="chip" aria-pressed={f.key === key} onClick={() => setKey(f.key)}>{f.short}</button>)}
      </div>
      {showTable ? (
        <div className="mt-5 max-h-96 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white"><tr className="border-b border-line"><th className="py-2">Crop</th><th>Median</th><th>Middle 90%</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.name} className="border-b border-line/60"><td className="py-1.5">{d.name}</td><td className="tabular-nums">{formatNumber(d.median)}</td><td className="tabular-nums text-muted">{formatNumber(d.low)} to {formatNumber(d.high)}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 h-[34rem]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12 }} barCategoryGap={4}>
              <CartesianGrid horizontal={false} stroke="#e6ece1" />
              <XAxis type="number" tick={{ fill: '#55675c', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={108} interval={0} tick={{ fill: '#17251d', fontSize: 12, width: 108 }} axisLine={{ stroke: '#b9c7b3' }} tickLine={false} />
              <Tooltip cursor={{ fill: '#eef7ec' }} content={<Tip unit={field.unit} />} />
              <Bar dataKey="median" fill="#2e7d4f" radius={[0, 4, 4, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <button type="button" className="mt-3 text-sm font-semibold text-leaf-700 underline underline-offset-4" onClick={() => setShowTable((s) => !s)}>
        {showTable ? 'Show chart' : 'Show as table'}
      </button>
    </section>
  )
}
