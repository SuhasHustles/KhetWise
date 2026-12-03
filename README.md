# KhetWise: Crop Recommendation Using Soil and Weather Data

React frontend for a data mining project. Users enter soil nutrients, pH, temperature and rainfall, and the app shows the crop predicted by your machine learning backend.

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # production files in dist/
```

## Connect your backend

With no configuration the app runs in **demo mode**. The demo service compares inputs with crop averages. It is **not a trained model**, and every demo result is labelled as such. Do not report its output as your project's results.

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_API_BASE_URL=/api` and `BACKEND_URL=http://localhost:8000`.
3. Restart `npm run dev`.

`/api` uses the Vite development proxy, so you need no CORS setup while developing. For a deployed build, set `VITE_API_BASE_URL` to the backend's full URL and enable CORS on the backend.

If a configured backend fails, the app shows the error. It never falls back to the demo.

## API contract

`POST /predict` with a JSON body:

```json
{ "N": 90, "P": 42, "K": 43, "ph": 6.5, "temperature": 20.9, "rainfall": 202.9 }
```

Response (only `crop` is required):

```json
{
  "crop": "rice",
  "confidence": 0.93,
  "alternatives": [{ "crop": "jute", "confidence": 0.05 }],
  "model": "Random forest"
}
```

* `crop` may also be named `prediction`, `recommended_crop` or `label`.
* `confidence` may also be `probability`, as 0 to 1 or 0 to 100. If absent, the app says none was provided.
* Errors: return a non-2xx status with `{ "detail": "message" }`.

If your names or format differ, edit `src/services/requestAdapter.js` and `responseAdapter.js`. The path and timeout are set in `.env.local`.

`examples/example_backend.py` is a small FastAPI server that follows this contract. Use it to test the connection or as a template for loading your own model.

## Humidity

The widely used 22-crop dataset also has a `humidity` column. If your model uses it, set `VITE_ENABLE_HUMIDITY=true`, and add `humidity` to your backend's input.

## Reference data

Crop ranges, charts, sample readings and the demo service use summary statistics in `src/data/cropProfiles.json`. These were computed from a public copy of the Crop Recommendation Dataset (2,200 rows, 22 crops) found at
`github.com/Gladiator07/Harvestify` (`Data-processed/crop_recommendation.csv`).
Check the dataset's source and terms before citing it. To rebuild from your own file:

```bash
python scripts/build_profiles.py path/to/your_dataset.csv
```

If your dataset has different crops, also update `src/data/cropInfo.js`. The crop notes there are general background written for this app; verify them before relying on them in a report.

## Structure

```
src/
  config/fields.js     input definitions and validation limits
  services/            API client, adapters, temporary demo service
  data/                crop notes and dataset statistics
  hooks/               prediction state and saved history
  components/          layout, form, result card, range ruler, chart
  pages/               Overview, Recommend, History, Crops, Soil guide
tests/                 unit tests
```

History is stored in the browser's localStorage (last 100 results) and can be exported as CSV.
