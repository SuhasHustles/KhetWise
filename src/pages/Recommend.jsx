import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import RecommendationForm, { emptyValues } from '../components/RecommendationForm.jsx'
import ResultCard from '../components/ResultCard.jsx'
import { ErrorResult, IdleResult, LoadingResult } from '../components/ResultStates.jsx'
import { FIELDS } from '../config/fields.js'
import { usePrediction } from '../hooks/usePrediction.js'

let draft = null

const toValues = (inputs) => ({ ...emptyValues(), ...Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, String(v)])) })

export default function Recommend() {
  const opened = useLocation().state?.entry
  const prediction = usePrediction(opened)
  const [values, setValues] = useState(() => (opened ? toValues(opened.inputs) : draft ?? emptyValues()))
  const panel = useRef(null)

  useEffect(() => { draft = values }, [values])

  // On narrow screens the result sits below the form, so bring it into view.
  const submitted = useRef(false)
  useEffect(() => {
    if (submitted.current && prediction.status !== 'idle' && window.innerWidth < 1280) panel.current?.scrollIntoView({ block: 'start' })
  }, [prediction.status])

  const submit = (v) => { submitted.current = true; prediction.run(v) }
  const stale = prediction.status === 'success' && FIELDS.some((f) => values[f.key] === '' || Number(values[f.key]) !== Number(prediction.entry.inputs[f.key]))

  return (
    <>
      <div className="no-print"><PageHeader title="Crop recommendation">Enter all {FIELDS.length} readings. Use the same units and rainfall period as your training data.</PageHeader></div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_1fr]">
        <div className="no-print"><RecommendationForm values={values} onChange={setValues} onSubmit={submit} onReset={prediction.reset} busy={prediction.status === 'loading'} /></div>
        <div ref={panel} className="scroll-mt-20" aria-live="polite">
          {prediction.status === 'idle' && <IdleResult />}
          {prediction.status === 'loading' && <LoadingResult />}
          {prediction.status === 'error' && <ErrorResult error={prediction.error} />}
          {prediction.status === 'success' && <ResultCard key={prediction.entry.id} entry={prediction.entry} stale={stale} />}
        </div>
      </div>
    </>
  )
}
