// Soil Health & Nutrient Guidance. Plain-language, general extension-style knowledge.
// Kept separate from components so it can be translated.
//
// Rules for this file: no fertiliser or lime quantities, no product names, no yield or profit
// claims. Anything about adding nutrients points to soil-test-based recommendations (Soil Health
// Card advice or the state agriculture department). Visible symptoms overlap with drought,
// disease, pests and waterlogging, so symptoms never replace a soil test.

export const SOIL_TEST_BASED_NOTE =
  'KhetWise gives no fertiliser or lime amounts. How much of anything to add, and when, must come from soil-test-based recommendations, such as the advice on your Soil Health Card or from your state agriculture department or Krishi Vigyan Kendra (KVK).'

export const SYMPTOMS_CAVEAT =
  'Leaf symptoms can also come from drought, waterlogging, disease, pests or herbicide damage, and deficiencies often occur together. Use symptoms only as a reason to get a soil test, not as a diagnosis.'

/** Labels and headings used by the Soil guide page, kept here so they can be translated. */
export const GUIDE_UI = {
  title: 'Soil guide',
  intro: 'What each input means, signs of too little or too much, and how to look after your soil. General background for learning, not a farm plan.',
  tocLabel: 'On this page',
  sections: {
    why: 'Why test your soil',
    card: 'Reading a Soil Health Card',
    ph: 'The pH scale at a glance',
    nutrients: 'Soil nutrients and pH',
    fertility: 'What soil fertility means',
    care: 'Looking after your soil',
    weather: 'Weather inputs',
    where: 'Where to get your soil tested',
  },
  tocShort: { why: 'Why test', card: 'Soil Health Card', ph: 'pH scale', nutrients: 'N, P, K and pH', fertility: 'Fertility', care: 'Soil care', weather: 'Weather', where: 'Where to test' },
  whenToTest: 'When to test',
  testLimits: 'What a soil test cannot tell you',
  howToTest: 'How to get a soil test',
  tooLittle: 'Signs of too little',
  tooMuch: 'Signs of too much',
  tooAcidic: 'If the soil is too acidic',
  tooAlkaline: 'If the soil is too alkaline',
  offTitle: 'If your value looks off:',
  offText: 'take it to your agriculture officer or KVK with your soil test report. Amounts to add must follow soil-test-based recommendations.',
  rangesLabel: 'Ranges in the training data',
  lowest: 'Lowest',
  median: 'Median',
  highest: 'Highest',
  unitUndefined: 'Unit not defined in the dataset.',
  rangesNotRatings: 'These numbers describe the dataset the model learned from. They are not ratings of whether a soil is low, adequate or high, and they are not targets to aim for.',
  opensNewTab: '(opens in a new tab)',
  phPrefix: 'pH',
}

export const WHEN_TO_TEST = [
  'Before sowing or planting a new crop, so you can plan with real numbers instead of guesses.',
  'After harvest, when the soil is not waterlogged and no fertiliser or manure was added in the last few weeks.',
  'When you start using a field for the first time, or change to a very different kind of crop.',
  'When a crop grows poorly and you cannot tell why. A test can help rule soil causes in or out.',
  'Again after some seasons, or after a big change such as flooding or heavy manure use. Your lab or agriculture officer can advise how often.',
]

export const TEST_LIMITS = [
  'It cannot tell you how much rain will come, or whether pests or disease will appear.',
  'It describes only the sample you sent. A badly taken sample gives a misleading result, so follow the sampling steps.',
  'A basic test may leave out some things, such as salinity, organic carbon or micronutrients. Ask the lab what is included.',
  'It does not choose the crop by itself. Water, climate, seed, labour and market matter too.',
]

export const SOIL_HEALTH_CARD = {
  intro: 'A Soil Health Card is issued under a Government of India scheme after your soil sample is tested. It describes the soil of your field and gives nutrient advice from the testing laboratory or department.',
  parametersTitle: 'What a card usually reports',
  parameters: [
    { group: 'Main nutrients', items: 'Nitrogen (N), phosphorus (P), potassium (K)' },
    { group: 'Secondary nutrient', items: 'Sulphur (S)' },
    { group: 'Micronutrients', items: 'Zinc, iron, copper, manganese, boron' },
    { group: 'Other soil properties', items: 'pH, electrical conductivity (EC, a measure of soluble salts) and organic carbon (OC)' },
  ],
  parametersNote: 'The list and layout differ between states, labs and years, so your card may look different.',
  readingTitle: 'How to read your card',
  reading: [
    'Each value describes the sample you submitted, so it describes your field at the time of sampling, not the whole village.',
    'Many cards print a rating beside a value, such as low, medium or high. Use the rating printed on your own card, because rating limits differ between labs and guidelines.',
    'Check the unit printed beside each value. KhetWise does not convert units.',
    'The nutrient advice on the card is a soil-test-based recommendation. Follow it, or ask your agriculture officer to explain it. KhetWise does not repeat or replace it.',
    'KhetWise’s model uses only N, P, K and pH from your card. EC, organic carbon, sulphur and micronutrients are not used for the recommendation but still matter for your field.',
  ],
}

export const WHY_TEST = [
  'A soil test measures what is actually in your field, so you do not have to guess from the crop’s look or from a neighbour’s field.',
  'Soils differ even within a village. Nutrient levels and pH change with soil type, past crops, manure and fertiliser history.',
  'Testing helps avoid both too little and too much. Over-use wastes money and can harm crops, soil and water, and under-use limits growth.',
  'Soil Health Cards from the government scheme give test results and crop-wise nutrient advice for your own field.',
  'Test before sowing, repeat periodically as your lab or officer advises, and re-test if you change crops or management a lot.',
]

export const PH_BANDS = [
  { name: 'Strongly acidic', range: 'below 5.5', color: '#c4553d' },
  { name: 'Slightly acidic', range: '5.5 to 6.5', color: '#e3a72f' },
  { name: 'Near neutral', range: '6.5 to 7.5', color: '#4c9a5b' },
  { name: 'Alkaline', range: 'above 7.5', color: '#3b6ea8' },
]
export const PH_BANDS_NOTE = 'Band names and limits differ slightly between labs and guidelines. Use the rating printed on your own report.'

/** The four soil inputs. */
export const NUTRIENT_GUIDE = {
  N: {
    role: 'Nitrogen drives leaf and stem growth and is part of chlorophyll, the green pigment plants use to make food.',
    low: ['Pale or yellowish-green leaves, usually starting on the older (lower) leaves.', 'Slow, stunted growth and thin stems.', 'Fewer tillers or branches.'],
    high: ['Very dark green, soft, leafy growth.', 'Delayed flowering and maturity, and less grain or fruit for the amount of foliage.', 'Weak stems that fall over (lodging) and more pest and disease pressure.'],
    note: 'Nitrogen is easily lost from soil through leaching and in gas form, so a single test reading is a snapshot. Legumes and organic matter add nitrogen over time.',
  },
  P: {
    role: 'Phosphorus supports root development, flowering, seed and fruit formation and energy transfer in the plant. It moves very little in soil.',
    low: ['Stunted plants with slow early growth, especially in cool weather.', 'Dark green or purplish colour on leaves or stems.', 'Late maturity, poor flowering and poor seed set.'],
    high: ['Rarely visible directly.', 'Very high phosphorus can tie up zinc and iron, causing deficiency symptoms for those nutrients.', 'Phosphorus washed off fields can pollute ponds and streams.'],
    note: 'Phosphorus availability depends strongly on soil pH. In strongly acidic or strongly alkaline soils, a plant can lack phosphorus even if the test shows some present.',
  },
  K: {
    role: 'Potassium regulates water movement in the plant, helps resist drought and disease, and improves grain and fruit quality.',
    low: ['Yellowing and then browning (scorching) along the edges and tips of older leaves.', 'Weak stems and lodging.', 'Small, poorly filled grain or fruit of low quality.'],
    high: ['Rarely visible directly.', 'Very high potassium can interfere with the uptake of calcium and magnesium.'],
    note: 'Potassium needs are high in many fruit and tuber crops. Light sandy soils tend to hold less than clay soils.',
  },
  ph: {
    role: 'pH measures how acidic or alkaline the soil is. It controls how easily roots can take up nutrients and how active soil microbes are.',
    low: ['In strongly acidic soil, plants can show poor root growth and stunted patchy stands.', 'Aluminium and manganese can reach harmful levels, and phosphorus, calcium and magnesium become less available.'],
    high: ['In alkaline soil, iron, zinc and manganese become less available, often showing as yellowing of the young leaves with green veins.', 'Very alkaline soils may also be salty or sodic. Soil Health Cards report EC (salinity), so check it too.'],
    note: 'pH changes slowly and only with soil-test-based management. Adding things without a test can push pH the wrong way.',
  },
}

export const FERTILITY = {
  title: 'What soil fertility means',
  intro: 'A fertile soil is more than its N, P and K numbers.',
  points: [
    'Physical condition: good structure, depth and drainage let roots grow and let air and water move.',
    'Chemical condition: enough nutrients in forms plants can take up, a suitable pH, and no harmful salt.',
    'Biological condition: living organisms and organic matter that release nutrients and bind soil into crumbs.',
    'Organic carbon, reported on many Soil Health Cards, is a common indicator of soil organic matter.',
    'Salinity: electrical conductivity (EC) shows how much soluble salt is in the soil. Salty soil can stress crops even when nutrients are plentiful.',
    'Micronutrients such as zinc, iron and boron are needed only in tiny amounts, but a shortage of one can limit a crop even when N, P and K are fine.',
    'Nutrients interact. pH changes how available they are, and too much of one can block the uptake of another.',
    'KhetWise’s model uses only N, P, K and pH from the soil, so it cannot see structure, salinity, organic matter or micronutrients.',
  ],
}

export const MANAGEMENT = [
  { title: 'Build organic matter', text: 'Compost, farmyard manure and crop residues improve structure, hold water and feed soil life. Do not burn residues if they can be returned to the soil.' },
  { title: 'Rotate crops', text: 'Alternating cereals with legumes and other crops breaks pest and disease cycles and spreads the demand on soil nutrients. Legumes also add some nitrogen.' },
  { title: 'Cover the soil (mulching)', text: 'A mulch of straw, leaves or crop residue reduces evaporation, moderates soil temperature, limits weeds and protects the surface from heavy rain.' },
  { title: 'Use cover crops and intercrops', text: 'Growing something between main crops, or mixing crops in the same field, protects soil from erosion and can improve fertility. Suitability depends on your area.' },
  { title: 'Protect against erosion', text: 'Contour cultivation, bunds and keeping the soil covered during rains help keep topsoil in place on slopes.' },
  { title: 'Manage water', text: 'Good drainage avoids waterlogging, and careful irrigation avoids salt build-up. Excess water also washes nutrients out of the root zone.' },
  { title: 'Avoid over-working the soil', text: 'Too much ploughing and compaction from heavy machinery or animals damage structure. Cultivate when soil is not too wet.' },
  { title: 'Handle salty soil with care', text: 'If your report shows high salinity (EC), ask your agriculture officer for local advice before you change irrigation or add anything, because the right action depends on your soil and water quality.' },
  { title: 'Keep simple records', text: 'Write down what you grew, which organic or other nutrient sources you used, and when you tested. Records help you and your agriculture officer see how the soil is changing over seasons.' },
  { title: 'Feed the crop by soil test', text: SOIL_TEST_BASED_NOTE },
]

/** Weather inputs. Shown as plain explanations. */
export const WEATHER_GUIDE = {
  temperature: 'Temperature sets the pace of germination and growth. Each crop has a comfortable band, and heat or cold outside it reduces growth. Where KhetWise fills this from your location it is a climate average, not a forecast.',
  humidity: 'Relative humidity affects water loss from leaves and the risk of fungal disease. It is mostly set by climate.',
  rainfall: 'Rainfall is the main natural water supply. The training data does not document the period its rainfall values cover. KhetWise assumes a monthly average and fills it that way from your location, which is an assumption, not a verified match.',
}
