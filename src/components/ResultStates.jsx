import { RefreshCw, ServerCrash, Sprout } from 'lucide-react'

export function IdleResult() {
  return (
    <div className="panel border-dashed p-8 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-leaf-50 text-leaf-600"><Sprout className="size-8" aria-hidden /></span>
      <h2 className="mt-4 text-xl font-semibold">Your recommendation will appear here</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted">Enter your soil and weather readings, or pick a sample, then select “Get recommendation”.</p>
    </div>
  )
}

export function LoadingResult() {
  return (
    <div className="panel p-8 text-center" role="status">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-leaf-100 text-leaf-700"><Sprout className="size-10 origin-bottom animate-sway" aria-hidden /></span>
      <p className="mt-4 font-display text-xl font-semibold">Analysing your readings</p>
      <div className="mt-6 space-y-3" aria-hidden>
        {[100, 82, 91].map((w) => <div key={w} className="h-3 animate-pulse rounded-full bg-mist" style={{ width: `${w}%` }} />)}
      </div>
    </div>
  )
}

export function ErrorResult({ error }) {
  return (
    <div role="alert" className="panel animate-rise border-red-200 bg-red-50 p-6">
      <ServerCrash className="size-9 text-red-700" aria-hidden />
      <h2 className="mt-3 text-xl font-semibold">{error.title ?? 'Something went wrong'}</h2>
      <p className="mt-1.5 text-sm">{error.message}</p>
      {error.detail && <p className="mt-3 break-all rounded-lg bg-white p-3 font-mono text-xs text-muted">{error.detail}</p>}
      <button type="submit" form="reading-form" className="btn btn-primary mt-5"><RefreshCw className="size-4" aria-hidden />Try again</button>
    </div>
  )
}
