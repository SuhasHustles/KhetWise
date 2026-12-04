import { CloudRain, Droplets, FlaskConical, Leaf, Sprout, Thermometer, Zap } from 'lucide-react'

export const HUMIDITY_ENABLED = import.meta.env?.VITE_ENABLE_HUMIDITY === 'true'

/**
 * One entry per model input. `key` is the name sent to the backend.
 * `min`/`max` are hard validation limits (values outside are rejected).
 * The narrower range seen in the dataset only produces a warning.
 */
const ALL_FIELDS = [
  {
    key: 'N', label: 'Nitrogen (N)', short: 'N', unit: 'soil ratio', min: 0, max: 300, step: 1, group: 'soil', icon: Leaf,
    hint: 'Nitrogen content from your soil test.',
    about: 'Nitrogen drives leaf and stem growth and is a building block of chlorophyll. Too little gives pale, stunted plants. Too much gives soft, leafy growth with less grain or fruit.',
    raise: 'Compost, farmyard manure, a legume rotation or a nitrogen fertiliser.',
  },
  {
    key: 'P', label: 'Phosphorus (P)', short: 'P', unit: 'soil ratio', min: 0, max: 300, step: 1, group: 'soil', icon: Zap,
    hint: 'Phosphorus content from your soil test.',
    about: 'Phosphorus supports root development, flowering and seed formation. It moves very little in soil, so it matters most near young roots.',
    raise: 'Rock phosphate, single super phosphate, bone meal or compost.',
  },
  {
    key: 'K', label: 'Potassium (K)', short: 'K', unit: 'soil ratio', min: 0, max: 300, step: 1, group: 'soil', icon: Sprout,
    hint: 'Potassium content from your soil test.',
    about: 'Potassium regulates water movement inside the plant and improves disease resistance and fruit quality.',
    raise: 'Muriate or sulphate of potash, or wood ash in small amounts.',
  },
  {
    key: 'ph', label: 'Soil pH', short: 'pH', unit: 'pH', min: 0, max: 14, step: 0.1, group: 'soil', icon: FlaskConical,
    hint: '7 is neutral. Below 7 is acidic, above 7 alkaline.',
    about: 'pH controls how easily roots can take up nutrients. Many field crops do best in slightly acidic to neutral soil.',
    raise: 'Agricultural lime raises pH. Elemental sulphur or organic matter helps lower it.',
  },
  {
    key: 'temperature', label: 'Temperature', short: 'Temp', unit: '°C', min: -10, max: 60, step: 0.1, group: 'weather', icon: Thermometer,
    hint: 'Average temperature for the growing period.',
    about: 'Temperature sets the pace of germination and growth. Each crop has a comfortable band, and heat or cold outside it reduces yield.',
    raise: 'Hard to change in open fields. Shift the sowing date or choose a suited variety.',
  },
  {
    key: 'humidity', label: 'Humidity', short: 'Humidity', unit: '%', min: 0, max: 100, step: 0.1, group: 'weather', icon: Droplets,
    hint: 'Average relative humidity.',
    about: 'Relative humidity affects water loss from leaves and the risk of fungal disease.',
    raise: 'Mostly set by climate. Spacing and irrigation timing change it slightly.',
  },
  {
    key: 'rainfall', label: 'Rainfall', short: 'Rain', unit: 'mm', min: 0, max: 5000, step: 0.1, group: 'weather', icon: CloudRain,
    hint: 'In mm, measured the same way as in your training data.',
    about: 'Rainfall is the main natural water supply. Use the same time period (monthly or seasonal average) that your training dataset uses, or predictions will be skewed.',
    raise: 'Supplement with irrigation, mulching or rainwater harvesting.',
  },
]

export const FIELDS = ALL_FIELDS.filter((f) => f.key !== 'humidity' || HUMIDITY_ENABLED)
