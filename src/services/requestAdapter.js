import { FIELDS } from '../config/fields.js'

/**
 * Shapes the form values into the JSON body your backend expects.
 * Change this function if your API uses different names (for example `nitrogen`)
 * or a nested format such as { features: [...] }.
 */
export function toRequestBody(values) {
  return Object.fromEntries(FIELDS.map((f) => [f.key, Number(values[f.key])]))
}
