// Report wording lives here (not in components) so it can be translated in Phase 4.

export const REPORT_DISCLAIMER =
  'This report is a data-driven suggestion from a course project. It is not a substitute for a laboratory soil report or for advice from your local agriculture department, Krishi Vigyan Kendra (KVK) or extension officer. It does not guarantee yield, quality or profit.'

export const REPORT_MODEL_NOTE =
  'The suggestion comes from a Random Forest model trained on a public crop-recommendation dataset. The model finds crops whose records in that dataset resemble your seven readings. The accuracy figure reported for the model is hold-out accuracy inside that dataset, not accuracy in real fields.'

export const REPORT_DEMO_NOTE =
  'DEMO RESULT. This was produced by the temporary demo service, which only compares your values with the average of each crop in the reference data. It is not a model prediction and must not be used to choose a crop.'

export const REPORT_UNKNOWN_SOURCE_NOTE =
  'This saved result does not record whether it came from the demo service or from the trained model, so treat it with caution.'

export const REPORT_PRECAUTIONS = [
  'Check every value against your soil test report before relying on the result. Values you typed or read from a card may contain mistakes.',
  'The training data does not state the units of its N, P and K columns, and Soil Health Cards usually use kg/ha. KhetWise does not convert units, so the match between your numbers and the data may be imperfect.',
  'Weather values obtained from your location are climate averages (an estimate), not forecasts and not measurements from your field. The dataset’s rainfall period is not documented; a monthly mean is assumed.',
  'A crop that fits the soil and weather numbers can still fail because of seed variety, sowing date, pests, disease, irrigation, market and local rules. The model does not see these.',
  'Fertiliser and lime decisions should follow soil-test-based recommendations from your state agriculture department or the Soil Health Card advice, not this report.',
  'Compare with a local expert (KVK or agriculture officer) before changing what you grow.',
]

/** Units to show in the report. N, P and K are deliberately not given a unit. */
export const REPORT_UNITS = {
  N: 'unit not defined in the dataset',
  P: 'unit not defined in the dataset',
  K: 'unit not defined in the dataset',
  ph: 'pH',
  temperature: '°C',
  humidity: '%',
  rainfall: 'mm (dataset period undocumented; monthly mean assumed)',
}

export const RANGE_STATUS_TEXT = {
  within: 'Within the range in the training data',
  below: 'Below the range in the training data',
  above: 'Above the range in the training data',
  unknown: 'No range available',
}
