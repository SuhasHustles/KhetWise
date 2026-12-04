import { MONTHS } from '../services/weatherService.js'

const SOIL = {
  manual: 'Typed in by you.',
  'soil-health-card': 'Read from your Soil Health Card and checked by you.',
  edited: 'Filled in earlier, then changed by you.',
  sample: 'Sample values, not from your field.',
}
const WEATHER = {
  manual: 'Typed in by you.',
  edited: 'Filled in from your location, then changed by you.',
  sample: 'Sample values, not from your field.',
}

/**
 * Turns saved provenance into display rows: [{ group, source, text, extra }].
 * Returns [] when nothing is recorded (older history entries).
 */
export function describeProvenance(provenance) {
  const { sources, soilMeta, weatherMeta } = provenance ?? {}
  if (!sources) return []
  const unitList = soilMeta?.units && Object.entries(soilMeta.units).filter(([, u]) => u).map(([k, u]) => `${k === 'ph' ? 'pH' : k}: ${u}`).join(', ')
  const weatherText = sources.weather === 'open-meteo' && weatherMeta
    ? `Average of ${weatherMeta.startYear}–${weatherMeta.endYear}, ${weatherMeta.months.map((m) => MONTHS[m - 1]).join(', ')}, near ${weatherMeta.place}. An estimate from Open-Meteo reanalysis data, not a weather-station reading.`
    : WEATHER[sources.weather]
  return [
    { group: 'soil', source: sources.soil, text: SOIL[sources.soil] ?? '', extra: sources.soil === 'soil-health-card' && unitList ? `Units on the card: ${unitList}.` : null },
    { group: 'weather', source: sources.weather, text: weatherText ?? '', extra: null },
  ].filter((r) => r.source)
}
