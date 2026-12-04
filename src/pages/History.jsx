import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Eye, History as HistoryIcon, Search, Trash2 } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ResultCard from '../components/ResultCard.jsx'
import { FIELDS } from '../config/fields.js'
import { getCrop } from '../data/cropInfo.js'
import { historyStore, useHistory } from '../hooks/useHistory.js'
import { downloadText, toCsv } from '../utils/csv.js'
import { formatDate, formatNumber, formatPercent } from '../utils/format.js'

export default function History() {
  const history = useHistory()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null)
  const shown = history.filter((e) => getCrop(e.result.crop).name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <PageHeader title="History" actions={history.length > 0 && (
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => downloadText('recommendation-history.csv', toCsv(history, FIELDS))}><Download className="size-4" aria-hidden />Export CSV</button>
          <button type="button" className="btn btn-ghost text-red-700" onClick={() => window.confirm('Delete all saved recommendations?') && historyStore.clear()}><Trash2 className="size-4" aria-hidden />Clear all</button>
        </div>
      )}>The last 100 recommendations, stored only in this browser.</PageHeader>

      {history.length === 0 ? (
        <div className="panel border-dashed p-10 text-center">
          <HistoryIcon className="mx-auto size-10 text-leaf-600" aria-hidden />
          <h2 className="mt-3 text-xl font-semibold">No recommendations yet</h2>
          <Link to="/recommend" className="btn btn-primary mt-5">Get a recommendation</Link>
        </div>
      ) : (<>
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label="Search history by crop" placeholder="Search by crop" value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" />
        </div>
        {shown.length === 0 && <p className="text-muted">No saved result matches “{query}”.</p>}
        <ul className="space-y-3">
          {shown.map((e) => {
            const crop = getCrop(e.result.crop)
            return (
              <li key={e.id} className="panel flex flex-wrap items-center gap-4 p-4">
                <span className="grid size-12 place-items-center rounded-xl bg-leaf-100 text-leaf-700"><crop.Icon className="size-6" aria-hidden /></span>
                <div className="min-w-40 flex-1">
                  <p className="font-display text-lg font-semibold">{crop.name}</p>
                  <p className="text-xs text-muted">{formatDate(e.createdAt)}</p>
                  <p className="mt-1 text-xs">
                    {e.result.source === 'demo' ? <span className="rounded-full bg-turmeric-100 px-2 py-0.5 font-medium text-turmeric-900">Demo</span> : <span className="rounded-full bg-leaf-100 px-2 py-0.5 font-medium text-leaf-700">Backend</span>}
                    {typeof e.result.confidence === 'number' && <span className="ml-2 text-muted">{formatPercent(e.result.confidence)} {e.result.source === 'demo' ? 'match' : 'confidence'}</span>}
                  </p>
                </div>
                <dl className="order-last grid w-full grid-cols-3 gap-x-5 gap-y-2 text-sm sm:grid-cols-6 md:order-none md:w-auto">
                  {FIELDS.map((f) => <div key={f.key}><dt className="text-xs text-muted">{f.short}</dt><dd className="font-semibold tabular-nums">{e.inputs[f.key] === undefined ? 'n/a' : formatNumber(e.inputs[f.key])}</dd></div>)}
                </dl>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setOpen(e)} aria-label={`View ${crop.name} result`} className="rounded-lg p-2.5 hover:bg-mist"><Eye className="size-5" /></button>
                  <button type="button" onClick={() => historyStore.remove(e.id)} aria-label={`Delete ${crop.name} result`} className="rounded-lg p-2.5 text-red-700 hover:bg-red-50"><Trash2 className="size-5" /></button>
                </div>
              </li>
            )
          })}
        </ul>
      </>)}

      {open && (
        <Modal title="Saved recommendation" onClose={() => setOpen(null)}>
          <div className="p-3">
            <ResultCard entry={open} printable={false} />
            <Link to="/recommend" state={{ entry: open }} className="btn btn-primary mt-3 w-full">Edit these inputs</Link>
          </div>
        </Modal>
      )}
    </>
  )
}
