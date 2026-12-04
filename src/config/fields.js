import { CloudRain, Droplets, FlaskConical, Leaf, Sprout, Thermometer, Zap } from 'lucide-react'

export const HUMIDITY_ENABLED = import.meta.env?.VITE_ENABLE_HUMIDITY === 'true'

/**
 * One entry per model input. `key` is the name sent to the backend.
 * `min`/`max` are hard validation limits (values outside are rejected).
 * The narrower range seen in the dataset only produces a warning.
 */
const ALL_FIELDS = [
  {
    key: 'N', label: 'Nitrogen (N)', short: 'N', unit: '', min: 0, max: 300, step: 1, group: 'soil', icon: Leaf,
    hint: 'From your soil test, exactly as printed. The dataset does not define the unit.',
  },
  {
    key: 'P', label: 'Phosphorus (P)', short: 'P', unit: '', min: 0, max: 300, step: 1, group: 'soil', icon: Zap,
    hint: 'From your soil test, exactly as printed. The dataset does not define the unit.',
  },
  {
    key: 'K', label: 'Potassium (K)', short: 'K', unit: '', min: 0, max: 300, step: 1, group: 'soil', icon: Sprout,
    hint: 'From your soil test, exactly as printed. The dataset does not define the unit.',
  },
  {
    key: 'ph', label: 'Soil pH', short: 'pH', unit: 'pH', min: 0, max: 14, step: 0.1, group: 'soil', icon: FlaskConical,
    hint: '7 is neutral. Below 7 is acidic, above 7 alkaline.',
  },
  {
    key: 'temperature', label: 'Temperature', short: 'Temp', unit: '°C', min: -10, max: 60, step: 0.1, group: 'weather', icon: Thermometer,
    hint: 'Average temperature for the growing period.',
  },
  {
    key: 'humidity', label: 'Humidity', short: 'Humidity', unit: '%', min: 0, max: 100, step: 0.1, group: 'weather', icon: Droplets,
    hint: 'Average relative humidity.',
  },
  {
    key: 'rainfall', label: 'Rainfall', short: 'Rain', unit: 'mm', min: 0, max: 5000, step: 0.1, group: 'weather', icon: CloudRain,
    hint: 'In mm. KhetWise assumes a monthly average, because the dataset’s period is not documented.',
  },
]

export const FIELDS = ALL_FIELDS.filter((f) => f.key !== 'humidity' || HUMIDITY_ENABLED)
