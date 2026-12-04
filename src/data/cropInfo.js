import { Apple, Banana, Bean, Cherry, Citrus, Coffee, Grape, Nut, Shirt, Sprout, TreePalm, Wheat } from 'lucide-react'
import profiles from './cropProfiles.json'
import { AGRONOMY } from './cropAgronomy.js'

export const CATEGORIES = ['Cereal', 'Pulse', 'Fruit', 'Commercial']

// General agronomy background. Seasons describe typical practice in India and vary by region.
const INFO = {
  rice: ['Rice', 'Cereal', Wheat, 'Kharif (monsoon)', 'High', 'A staple grain grown mostly in flooded or well-watered fields with heavy, water-retaining soil.', 'Keep water management steady during flowering.'],
  maize: ['Maize', 'Cereal', Wheat, 'Kharif, also rabi and spring', 'Medium', 'A fast-growing cereal used for food, feed and starch. It prefers fertile, well-drained soil.', 'Avoid waterlogging, especially at the seedling stage.'],
  chickpea: ['Chickpea', 'Pulse', Bean, 'Rabi (winter)', 'Low', 'A cool-season pulse that grows well on residual soil moisture and fixes nitrogen.', 'Excess irrigation encourages wilt and rot.'],
  kidneybeans: ['Kidney beans', 'Pulse', Bean, 'Rabi in plains, kharif in hills', 'Medium', 'A protein-rich bean that likes mild weather and loose, well-drained soil.', 'Protect from frost and standing water.'],
  pigeonpeas: ['Pigeon peas', 'Pulse', Bean, 'Kharif', 'Low to medium', 'A deep-rooted, drought-tolerant pulse (arhar or tur), often intercropped with cereals.', 'Good drainage matters more than frequent watering.'],
  mothbeans: ['Moth beans', 'Pulse', Bean, 'Kharif', 'Low', 'A hardy legume suited to hot, dry regions and light sandy soil.', 'A useful choice where rainfall is unreliable.'],
  mungbean: ['Mung bean', 'Pulse', Bean, 'Kharif and summer', 'Low to medium', 'A short-duration pulse (green gram) that fits neatly between main crops.', 'Harvest promptly to limit pod shattering.'],
  blackgram: ['Black gram', 'Pulse', Bean, 'Kharif and summer', 'Medium', 'A warm-season pulse (urad) that improves soil nitrogen.', 'Watch for yellow mosaic virus and control whitefly.'],
  lentil: ['Lentil', 'Pulse', Bean, 'Rabi', 'Low', 'A cool-season pulse that does well in rice fallows and light to medium soil.', 'One or two timely irrigations are usually enough.'],
  pomegranate: ['Pomegranate', 'Fruit', Cherry, 'Perennial', 'Low to medium', 'A drought-hardy fruit shrub suited to semi-arid conditions.', 'Irregular watering causes fruit cracking.'],
  banana: ['Banana', 'Fruit', Banana, 'Perennial, planted most of the year', 'High', 'A heavy-feeding tropical fruit that needs rich soil and steady moisture.', 'Prop plants and shelter them from strong wind.'],
  mango: ['Mango', 'Fruit', Apple, 'Perennial', 'Low to medium', 'A long-lived tropical fruit tree that flowers best after a dry spell.', 'Rain during flowering can reduce fruit set.'],
  grapes: ['Grapes', 'Fruit', Grape, 'Perennial vine', 'Medium', 'A trained vine crop that responds strongly to potassium and careful pruning.', 'Keep foliage airy to limit mildew.'],
  watermelon: ['Watermelon', 'Fruit', Cherry, 'Summer', 'Medium', 'A warm-season vine that thrives in sandy loam.', 'Reduce water as fruit ripens to improve sweetness.'],
  muskmelon: ['Muskmelon', 'Fruit', Cherry, 'Summer', 'Low to medium', 'A warm, dry-season melon for light, well-drained soil.', 'High humidity raises disease pressure.'],
  apple: ['Apple', 'Fruit', Apple, 'Perennial', 'Medium', 'A temperate fruit tree that needs winter chilling, usually grown in hill regions.', 'Check chilling hours as well as average temperature.'],
  orange: ['Orange', 'Fruit', Citrus, 'Perennial', 'Medium', 'A citrus tree that prefers light, well-drained soil.', 'Poor drainage leads to root rot.'],
  papaya: ['Papaya', 'Fruit', Apple, 'Perennial, short-lived', 'Medium to high', 'A quick-bearing tropical fruit that is sensitive to frost and waterlogging.', 'Plant on raised beds in wet areas.'],
  coconut: ['Coconut', 'Commercial', TreePalm, 'Perennial', 'High', 'A palm of humid tropical and coastal areas, grown for nuts, oil and fibre.', 'Mulch the basin to hold moisture through dry months.'],
  cotton: ['Cotton', 'Commercial', Shirt, 'Kharif', 'Medium', 'The main natural fibre crop, with a long season and a preference for deep soil.', 'Scout regularly for bollworm and sucking pests.'],
  jute: ['Jute', 'Commercial', Sprout, 'Pre-monsoon to monsoon', 'High', 'A bast fibre crop of warm, humid river plains.', 'Clean water is needed for retting after harvest.'],
  coffee: ['Coffee', 'Commercial', Coffee, 'Perennial', 'High', 'A shade-friendly plantation crop of tropical highlands.', 'Good drainage and shade management protect quality.'],
}

export const normaliseCropKey = (name = '') => String(name).toLowerCase().replace(/[^a-z]/g, '')

const titleCase = (s) => String(s).replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

/** Always returns something displayable, even for a crop this app has no notes on. */
export function getCrop(name) {
  const key = normaliseCropKey(name)
  const entry = INFO[key]
  const profileKey = Object.keys(profiles.crops).find((k) => normaliseCropKey(k) === key)
  const profile = profileKey ? profiles.crops[profileKey] : null
  if (!entry) return { key, name: titleCase(name), known: false, Icon: Nut, profile, agro: null }
  const [label, category, Icon, season, water, summary, tip] = entry
  return { key, name: label, known: true, category, Icon, season, water, summary, tip, profile, agro: AGRONOMY[key] ?? null }
}

export const ALL_CROPS = Object.keys(INFO).map(getCrop).sort((a, b) => a.name.localeCompare(b.name))
export { profiles }
