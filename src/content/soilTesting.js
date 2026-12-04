// Plain-language soil testing content. Kept separate from components so it can be translated.
// Sampling advice follows widely published extension practice. Where a lab gives different
// instructions, the lab's instructions always win, and the guide says so.

export const DATASET_UNITS_NOTE =
  'KhetWise’s training data does not state the units of its N, P and K columns, and Soil Health Cards usually report them in kg/ha. Enter the numbers exactly as printed on your report. The recommendation is a data-driven suggestion for discussion with your agriculture officer, not a laboratory-grade fertiliser or crop plan.'

export const READING_HELP = [
  { key: 'N', title: 'Nitrogen (N)', plain: 'Helps plants grow green leaves and stems.', where: 'Look for “Available Nitrogen” or “N”.' },
  { key: 'P', title: 'Phosphorus (P)', plain: 'Helps roots grow and plants flower and set seed.', where: 'Look for “Available Phosphorus” or “P”.' },
  { key: 'K', title: 'Potassium (K)', plain: 'Helps plants resist disease and drought and improves fruit and grain quality.', where: 'Look for “Available Potassium” or “K”.' },
  { key: 'ph', title: 'Soil pH', plain: 'Tells you if the soil is acidic (below 7), neutral (about 7) or alkaline (above 7).', where: 'Look for “pH” or “Soil reaction”. It is a small number, usually between 4 and 9.' },
]

export const SAMPLING_STEPS = [
  {
    id: 'collect', art: 'zigzag', title: 'Collect soil from many spots',
    points: [
      'Test each field separately. If one field has clearly different soil, slope or past crops, sample that part separately.',
      'Walk across the field in a zig-zag or “W” pattern and take soil from about 8 to 10 spots. Take more spots for a large or uneven field.',
      'Avoid field edges, bunds, spots near trees or compost heaps, wet patches, and places where fertiliser or manure was just dumped.',
      'Best time: before sowing or after harvest, when the soil is not waterlogged. Wait several weeks after applying fertiliser or manure.',
    ],
  },
  {
    id: 'dig', art: 'vcut', title: 'Dig a V-shaped hole and take a thin slice',
    points: [
      'Clear away surface grass, leaves and stones.',
      'Dig a V-shaped hole about 15 cm (6 inches) deep for most field crops. Orchards and tree crops need deeper sampling, so ask your agriculture officer or the lab.',
      'Cut a thin slice of soil from one side of the V, from top to bottom, and put it in a clean plastic bucket.',
      'Use a clean spade or auger. Avoid rusty tools and containers that held fertiliser, pesticide or chemicals.',
    ],
  },
  {
    id: 'mix', art: 'mix', title: 'Mix and reduce to one sample',
    points: [
      'Mix all slices thoroughly on a clean plastic sheet or in the bucket and break up lumps.',
      'Spread the soil in a circle, divide it into four equal parts, and throw away two opposite parts. Mix the rest and repeat until about half a kilogram (500 g) remains.',
      'If the soil is wet, spread it on clean paper in the shade to dry. Do not dry it in direct sun or on a hot surface.',
    ],
  },
  {
    id: 'label', art: 'label', title: 'Pack and label the sample',
    points: [
      'Put the soil in a clean cloth or plastic bag and close it well.',
      'Write the farmer’s name, village, field name or survey number, date, and the crop you plan to grow. Put one label inside the bag and one outside.',
      'Take a note of the last crop and any fertiliser or manure used. The lab or officer may ask.',
    ],
  },
  {
    id: 'submit', art: 'lab', title: 'Submit it to a soil testing lab',
    points: [
      'Take the sample to a government soil testing laboratory, your local agriculture department office, or a Krishi Vigyan Kendra (KVK). Ask how to submit it, what it costs and how long it takes.',
      'You can look up laboratories by state and district on the Soil Health Card portal, and find your district KVK on the ICAR KVK portal (links below).',
      'Ask for N, P, K and pH. Labs usually test more, such as organic carbon and micronutrients.',
    ],
  },
  {
    id: 'enter', art: 'phone', title: 'Enter your results in KhetWise',
    points: [
      'When your Soil Health Card or report is ready, open the “Upload card” tab and take a clear photo or upload the PDF, or type the values in the “Enter values” tab.',
      'Check every number against your report before continuing. KhetWise never uses card readings until you confirm them.',
    ],
  },
]

// Only portals whose purpose was confirmed. KhetWise does not list lab addresses or opening
// times, because those change and must come from the official sources below.
export const RESOURCES = [
  { name: 'Soil Health Card portal', url: 'https://soilhealth.dac.gov.in', use: 'Locate a soil testing laboratory by state and district, track a sample, and download your Soil Health Card. Run by the Government of India, Ministry of Agriculture & Farmers Welfare.' },
  { name: 'ICAR Krishi Vigyan Kendra (KVK) portal', url: 'https://kvk.icar.gov.in', use: 'Find the KVK in your district by state and district. KVKs are district agricultural science centres, and some offer soil testing.' },
]

export const OFFICE_ADVICE =
  'You can also ask at your taluk or district Agriculture Department office. In Karnataka, the Department of Agriculture’s Raitha Samparka Kendras are the usual first point of contact for farmers. Availability, fees and timings vary by place, so call or visit before you travel.'

export const LAB_FIRST_NOTE = 'If your lab or officer gives you different sampling instructions, follow theirs.'
