import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TriangleAlert, ArrowRight, FileText, Loader2, ScanLine, Upload, X } from 'lucide-react'
import { DATASET_UNITS_NOTE, READING_HELP } from '../../content/soilTesting.js'
import { useHealth } from '../../hooks/useHealth.js'
import { ACCEPTED, ExtractError, checkFile, extractSoil } from '../../services/soilExtractService.js'
import { inputStore } from '../../state/inputStore.js'
import { validateField } from '../../utils/validation.js'
import { SOIL_FIELDS } from './ManualSoilEntry.jsx'

const METHOD = { ocr: 'photo reading (OCR)', pdf_text: 'the text inside the PDF', 'pdf_text+ocr': 'the PDF text and photo reading (OCR)' }

export default function CardUpload({ onUseManual }) {
  const navigate = useNavigate()
  const health = useHealth()
  const input = useRef(null)
  const abort = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [status, setStatus] = useState('idle') // idle | reading | review | error
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [vals, setVals] = useState({})
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => { // image preview, released when replaced
    if (!file || !file.type.startsWith('image/')) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const ocrDown = health.state === 'online' && health.info?.ocr && !health.info.ocr.available

  const pick = (f) => {
    const problem = checkFile(f)
    setResult(null); setConfirmed(false)
    if (problem) { setFile(null); setError(new ExtractError(problem)); setStatus('error'); return }
    setFile(f); setError(null); setStatus('idle')
  }

  const read = async () => {
    abort.current?.abort()
    const ctrl = (abort.current = new AbortController())
    setStatus('reading'); setError(null)
    try {
      const r = await extractSoil(file, { signal: ctrl.signal })
      if (ctrl.signal.aborted) return
      setResult(r)
      setVals(Object.fromEntries(SOIL_FIELDS.map((f) => [f.key, r.fields[f.key] ? String(r.fields[f.key].value) : ''])))
      setStatus('review')
    } catch (e) {
      if (ctrl.signal.aborted) return
      setError(e instanceof ExtractError ? e : new ExtractError('Something went wrong while reading the card.')); setStatus('error')
    }
  }

  const reset = () => { abort.current?.abort(); setFile(null); setResult(null); setStatus('idle'); setError(null); setConfirmed(false); if (input.current) input.current.value = '' }

  const checks = Object.fromEntries(SOIL_FIELDS.map((f) => [f.key, validateField(f, vals[f.key])]))
  const valid = SOIL_FIELDS.every((f) => !checks[f.key].error)
  const units = result ? Object.fromEntries(SOIL_FIELDS.map((f) => [f.key, result.fields[f.key]?.unit ?? null])) : null

  const useValues = () => {
    inputStore.setSoil(vals, { source: 'soil-health-card', units, method: result.method })
    navigate('/recommend')
  }

  return (
    <div className="panel space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Upload your Soil Health Card</h2>
        <p className="mt-1 text-sm text-muted">Upload a PDF, or a clear, flat, well-lit photo of the card. KhetWise will try to read the values, then you check and correct them. Your file is read once and is not stored.</p>
      </div>

      {ocrDown && <p role="status" className="flex gap-2.5 rounded-xl bg-turmeric-100 p-3.5 text-sm text-turmeric-900"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />Card reading is not installed on the server (the Tesseract program is missing). You can still <button type="button" className="font-semibold underline" onClick={onUseManual}>enter values manually</button>.</p>}

      {status !== 'review' && (
        <>
          <label htmlFor="card-file" className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-leaf-600/50 bg-leaf-50 p-8 text-center transition hover:bg-leaf-100 focus-within:outline-3 focus-within:outline-turmeric">
            <Upload className="size-9 text-leaf-700" aria-hidden />
            <span className="text-lg font-semibold">{file ? 'Choose a different file' : 'Choose a PDF or photo'}</span>
            <span className="text-sm text-muted">PDF, JPG, PNG or WebP, up to 8 MB</span>
            <input ref={input} id="card-file" type="file" accept={ACCEPTED} className="sr-only" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
          </label>

          {file && (
            <div className="flex items-center gap-3 rounded-xl border border-line p-3">
              {preview ? <img src={preview} alt="Your uploaded card" className="size-16 rounded-lg object-cover" /> : <span className="grid size-16 place-items-center rounded-lg bg-mist"><FileText className="size-7 text-muted" aria-hidden /></span>}
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{file.name}</p><p className="text-xs text-muted">{(file.size / 1024).toFixed(0)} KB</p></div>
              <button type="button" onClick={reset} aria-label="Remove file" className="rounded-lg p-2.5 hover:bg-mist"><X className="size-5" /></button>
            </div>
          )}

          {status === 'error' && error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm">
              <p className="font-semibold text-red-800">{error.message}</p>
              <button type="button" onClick={onUseManual} className="mt-2 font-semibold text-leaf-700 underline underline-offset-4">Enter the values manually instead</button>
            </div>
          )}

          {status === 'reading' && <p role="status" className="flex items-center gap-3 rounded-xl bg-mist p-4 text-sm"><Loader2 className="size-5 animate-spin text-leaf-700" aria-hidden />Reading your card. This can take up to a minute for photos.</p>}

          <button type="button" disabled={!file || status === 'reading'} onClick={read} className="btn btn-primary w-full py-4 text-base sm:w-auto"><ScanLine className="size-5" aria-hidden />Read values from card</button>
        </>
      )}

      {status === 'review' && result && (
        <div className="space-y-5">
          <p role="status" className="rounded-xl bg-leaf-50 p-4 text-sm"><strong>These are only suggestions.</strong> KhetWise read them from {METHOD[result.method] ?? 'your file'}. Reading can make mistakes, so compare each number with your card and fix anything that is wrong.</p>
          {result.warnings?.map((w) => <p key={w} className="flex gap-2 text-sm text-turmeric-900"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{w}</p>)}

          <div className="grid gap-4 sm:grid-cols-2">
            {SOIL_FIELDS.map((f) => {
              const c = result.fields[f.key]
              const help = READING_HELP.find((h) => h.key === f.key)
              const err = checks[f.key].error
              return (
                <div key={f.key} className={`rounded-2xl border p-4 ${c ? (c.confidence === 'high' ? 'border-line' : 'border-turmeric') : 'border-dashed border-turmeric'}`}>
                  <label htmlFor={`card-${f.key}`} className="text-base font-semibold">{help.title}</label>
                  <div className="relative mt-2">
                    <input id={`card-${f.key}`} type="number" inputMode="decimal" step="any" value={vals[f.key] ?? ''} aria-invalid={Boolean(err)} aria-describedby={`card-${f.key}-msg`}
                      onChange={(e) => { setVals({ ...vals, [f.key]: e.target.value }); setConfirmed(false) }} onWheel={(e) => e.currentTarget.blur()}
                      className={`input pr-16 text-lg tabular-nums ${err ? 'border-red-600! bg-red-50' : ''}`} />
                    {c?.unit && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">{c.unit}</span>}
                  </div>
                  <p id={`card-${f.key}-msg`} aria-live="polite" className="mt-1.5 text-xs text-muted">
                    {err ? <span className="font-medium text-red-700">{err}</span>
                      : c ? <>Found on this line: “{c.line}”{c.confidence !== 'high' && <span className="font-medium text-turmeric-900"> · please double-check</span>}{c.rating && ` · card says ${c.rating}`}</>
                      : <span className="font-medium text-turmeric-900">Not found. Type the value from your card.</span>}
                  </p>
                </div>
              )
            })}
          </div>

          <p className="flex gap-2.5 rounded-xl bg-turmeric-100 p-3.5 text-sm text-turmeric-900"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{DATASET_UNITS_NOTE}</p>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4 text-[15px]">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 size-5 accent-leaf-600" />
            <span>I have checked all four numbers above against my Soil Health Card and they are correct.</span>
          </label>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" className="btn btn-ghost" onClick={reset}>Upload a different file</button>
            <button type="button" disabled={!valid || !confirmed} onClick={useValues} className="btn btn-primary flex-1 py-4 text-base">Use these verified values <ArrowRight className="size-5" aria-hidden /></button>
          </div>
          {(!valid || !confirmed) && <p className="text-xs text-muted">{!valid ? 'Fill in or fix every value to continue.' : 'Tick the box above to continue.'}</p>}
        </div>
      )}
    </div>
  )
}
