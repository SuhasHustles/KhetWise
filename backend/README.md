# KhetWise backend

FastAPI server that serves a model trained on `data/crop_recommendation.csv`
(2,200 rows, 22 crops, 7 features: N, P, K, temperature, humidity, ph, rainfall).

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python train.py                  # creates model/crop_model.joblib + model_meta.json
uvicorn app:app --port 8000      # http://localhost:8000/docs
```

### Card reading (OCR)

`/extract-soil` needs the **Tesseract** program in addition to the Python packages:

* Windows: install from <https://github.com/UB-Mannheim/tesseract/wiki> and add it to PATH
* Ubuntu/Debian: `sudo apt install tesseract-ocr` (add `tesseract-ocr-kan` for Kannada text)
* macOS: `brew install tesseract`

`GET /health` reports `ocr.available`, and the Soil test page tells the farmer when it is missing. Without Tesseract the rest of the API works normally and farmers can still enter values manually.

Tests: `python -m unittest discover -s tests -v` (the image tests are skipped if Tesseract is absent).

Then, in a second terminal in the project root: `npm install && npm run dev`.

| Endpoint | Purpose |
|---|---|
| `GET /health` | Connection status shown in the app sidebar |
| `GET /model-info` | Accuracy, class list, feature importance |
| `POST /extract-soil` | Multipart upload (`file`): PDF, JPG, PNG or WebP up to 8 MB. Returns candidate N, P, K, pH values with the matched line, unit and a confidence flag. Nothing is stored |
| `POST /predict` | Returns crop, confidence, alternatives (real `predict_proba` values) |

The feature order lives in `model/model_meta.json` and is written by `train.py`, so training and serving always agree.
Retrain with your own CSV: `python train.py path/to/file.csv` (same 8 column names).

If `uvicorn` fails with an OpenTelemetry error, you installed a FastAPI version that differs from `requirements.txt`; reinstall with `pip install -r requirements.txt`.
