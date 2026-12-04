import { useEffect, useRef, useState } from 'react'
import { CloudSun, Loader2, LocateFixed, MapPin, Search } from 'lucide-react'
import { MONTHS, SEASONS, WeatherError, YEARS_AVERAGED, fetchClimate, searchPlaces } from '../services/weatherService.js'

const monthList = (months) => months.map((m) => MONTHS[m - 1]).join(', ')

/** Find a place, pick the growing-season months, review the averages, then apply them to the form. */
export default function WeatherLocator({ onApply }) {
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState(null)
  const [place, setPlace] = useState(null)
  const [months, setMonths] = useState([])
  const [busy, setBusy] = useState(null) // 'search' | 'locate' | 'climate'
  const [error, setError] = useState(null)
  const [climate, setClimate] = useState(null)
  const ctrl = useRef(null)
  useEffect(() => () => ctrl.current?.abort(), [])

  const fresh = () => { ctrl.current?.abort(); ctrl.current = new AbortController(); return ctrl.current.signal }
  const fail = (e) => { if (e?.name === 'AbortError') return; setError(e instanceof WeatherError ? e.message : 'Something went wrong. You can type the weather values yourself below.') }

  const search = async (e) => {
    e.preventDefault()
    if (query.trim().length < 2) return setError('Type at least 2 letters of your village, town or district.')
    setBusy('search'); setError(null); setClimate(null); setPlace(null)
    try { setPlaces(await searchPlaces(query, { signal: fresh() })) } catch (err) { fail(err) } finally { setBusy(null) }
  }

  const locate = () => {
    if (!navigator.geolocation) return setError('This device cannot share its location. Search for your place instead.')
    setBusy('locate'); setError(null); setClimate(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords
        const p = { id: 'device', label: `Your current location (${lat.toFixed(2)}, ${lon.toFixed(2)})`, lat, lon }
        setPlaces([p]); setPlace(p); setBusy(null)
      },
      () => { setBusy(null); setError('Could not get your location. Allow location access, or search for your place.') },
      { timeout: 15000, maximumAge: 600000 },
    )
  }

  const toggleMonth = (m) => { setClimate(null); setMonths((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m])) }
  const preset = (s) => { setClimate(null); setMonths(s.months) }

  const load = async () => {
    setBusy('climate'); setError(null); setClimate(null)
    try { setClimate(await fetchClimate({ lat: place.lat, lon: place.lon, months, signal: fresh() })) } catch (err) { fail(err) } finally { setBusy(null) }
  }

  const apply = () => {
    const f = (n) => (n === null ? '' : String(n))
    onApply({ temperature: f(climate.temperature), humidity: f(climate.humidity), rainfall: f(climate.rainfall) },
      { source: 'open-meteo', place: place.label, lat: place.lat, lon: place.lon, months: climate.months, startYear: climate.startYear, endYear: climate.endYear })
  }

  return (
    <section aria-labelledby="wx-title" className="mb-6 rounded-2xl border border-rain/30 bg-[#f2f8fb] p-4 sm:p-5">
      <h3 id="wx-title" className="flex items-center gap-2 text-base font-semibold"><CloudSun className="size-5 text-rain" aria-hidden />Fill weather from your location</h3>
      <p className="mt-1 text-sm text-muted">Optional. You can also type the three weather values yourself below.</p>

      <form onSubmit={search} className="mt-4 flex flex-col gap-2 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label="Village, town or district" placeholder="Village, town or district" value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" />
        </div>
        <button type="submit" disabled={busy === 'search'} className="btn btn-ghost">{busy === 'search' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Search className="size-4" aria-hidden />}Search</button>
        <button type="button" onClick={locate} disabled={busy === 'locate'} className="btn btn-ghost">{busy === 'locate' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LocateFixed className="size-4" aria-hidden />}Use my location</button>
      </form>

      {places && (places.length === 0
        ? <p className="mt-3 text-sm text-muted">No place found. Try the nearest town or your district name, or use your location.</p>
        : <fieldset className="mt-3"><legend className="mb-1.5 text-sm font-medium">Choose your place</legend>
            <div className="grid gap-2">
              {places.map((p) => (
                <label key={p.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white p-3 text-sm ${place?.id === p.id ? 'border-leaf-600 ring-2 ring-leaf-600/30' : 'border-line'}`}>
                  <input type="radio" name="wx-place" checked={place?.id === p.id} onChange={() => { setPlace(p); setClimate(null) }} className="size-4 accent-leaf-600" />
                  <MapPin className="size-4 shrink-0 text-rain" aria-hidden />{p.label}
                </label>
              ))}
            </div>
          </fieldset>)}

      {place && (
        <fieldset className="mt-4">
          <legend className="mb-1.5 text-sm font-medium">Which months will the crop grow? (growing season)</legend>
          <div className="mb-2 flex flex-wrap gap-2">{SEASONS.map((s) => <button key={s.id} type="button" className="chip" aria-pressed={s.months.length === months.length && s.months.every((m) => months.includes(m))} onClick={() => preset(s)}>{s.label}</button>)}</div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">{MONTHS.map((n, i) => <button key={n} type="button" className="chip px-0 text-center" aria-pressed={months.includes(i + 1)} onClick={() => toggleMonth(i + 1)}>{n}</button>)}</div>
          <p className="mt-1.5 text-xs text-muted">Season dates are typical for India and vary by region and crop. Adjust the months to match your plan.</p>
          <button type="button" onClick={load} disabled={!months.length || busy === 'climate'} className="btn btn-primary mt-3 w-full sm:w-auto">
            {busy === 'climate' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CloudSun className="size-4" aria-hidden />}{busy === 'climate' ? 'Getting weather…' : 'Get weather averages'}
          </button>
        </fieldset>
      )}

      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}

      {climate && (
        <div role="status" className="mt-4 rounded-xl border border-line bg-white p-4">
          <p className="text-sm font-semibold">Review before using</p>
          <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
            {[['Avg temperature', climate.temperature, '°C'], ['Avg humidity', climate.humidity, '%'], ['Avg monthly rain', climate.rainfall, 'mm']].map(([l, v, u]) => (
              <div key={l} className="rounded-xl bg-mist p-3"><dt className="text-xs text-muted">{l}</dt><dd className="mt-1 font-display text-xl font-bold tabular-nums">{v === null ? 'n/a' : v}<span className="ml-0.5 text-xs font-normal text-muted">{v === null ? '' : u}</span></dd></div>
            ))}
          </dl>
          {climate.humidity === null && <p className="mt-2 text-xs text-turmeric-900">Humidity was not available for this place. Please type it in.</p>}
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Average of {climate.startYear}–{climate.endYear} ({YEARS_AVERAGED} years) for {monthList(climate.months)} near {place.label}. These are model-based estimates from reanalysis data, not readings from a weather station at your field.
          </p>
          <details className="mt-2 text-xs text-muted">
            <summary className="font-medium text-ink">How these values are worked out</summary>
            <p className="mt-1.5 leading-relaxed">Temperature and humidity are averages of daily values over the chosen months. Rainfall is the average total for one month, across the chosen months and years. The crop dataset behind the model does not state its time period; its rainfall values fit an average monthly figure, so that is what is used here. Treat this as an approximation and change any number you know better.</p>
          </details>
          <button type="button" onClick={apply} className="btn btn-accent mt-4 w-full">Use these weather values</button>
        </div>
      )}
    </section>
  )
}
